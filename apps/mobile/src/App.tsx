import { type ComponentRef, useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, AppState, Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { WebView, type WebViewNavigation } from "react-native-webview";
import { appStateScript, pageScript, parseMessage, registerDeviceScript } from "./bridge";
import { APP_UA, BRAND, TABS, WEB_URL, colors, opensInApp, tabForPath, type TabKey } from "./config";
import { openMap } from "./maps";
import { Shell } from "./Shell";
import { getPushToken, onNotificationOpen, pushPermission, type PushPermission } from "./push";

// 첫 화면을 다 불러올 때까지 시작 화면을 보여 준다
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

function Main() {
  const [tab, setTab] = useState<TabKey>("home");
  // 한 번 연 탭은 웹뷰를 유지해 스크롤·입력 상태를 지킨다
  const [mounted, setMounted] = useState<Set<TabKey>>(() => new Set<TabKey>(["home"]));
  const [online, setOnline] = useState(true);
  type WebViewRef = ComponentRef<typeof WebView>;
  const views = useRef<Partial<Record<TabKey, WebViewRef | null>>>({});
  const [paths, setPaths] = useState<Partial<Record<TabKey, string>>>({});

  const [tops, setTops] = useState<Partial<Record<TabKey, string>>>({});

  useEffect(() => NetInfo.addEventListener((s) => setOnline(s.isConnected !== false)), []);

  // 인터넷이 아주 느려도 시작 화면에 갇히지 않게 한다
  useEffect(() => {
    const t = setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 6000);
    return () => clearTimeout(t);
  }, []);

  // 알림 권한 상태를 웹에 알려 준다 (iOS 설정에서 돌아오면 다시 확인)
  const [permission, setPermission] = useState<PushPermission>("undetermined");
  useEffect(() => {
    const check = () => pushPermission().then(setPermission).catch(() => {});
    check();
    const sub = AppState.addEventListener("change", (s) => s === "active" && check());
    return () => sub.remove();
  }, []);
  useEffect(() => {
    for (const v of Object.values(views.current)) v?.injectJavaScript(appStateScript(permission));
  }, [permission]);

  const go = useCallback((key: TabKey, path?: string) => {
    setMounted((m) => (m.has(key) ? m : new Set(m).add(key)));
    setTab(key);
    if (path) {
      setPaths((p) => ({ ...p, [key]: path }));
      views.current[key]?.injectJavaScript(`location.assign(${JSON.stringify(path)});true;`);
    }
  }, []);

  useEffect(() => onNotificationOpen((path) => go(tabForPath(path), path)), [go]);

  const onSelect = (key: TabKey, repeated: boolean) => {
    if (repeated) {
      // 같은 탭을 다시 누르면 탭의 첫 화면으로
      const root = TABS.find((t) => t.key === key)!.path;
      views.current[key]?.injectJavaScript(`location.assign(${JSON.stringify(root)});true;`);
    } else go(key);
  };

  const onMessage = (key: TabKey) => async (e: { nativeEvent: { data: string } }) => {
    const msg = parseMessage(e.nativeEvent.data);
    if (!msg) return;
    if (msg.type === "TOP_COLOR") setTops((c) => ({ ...c, [key]: msg.payload.color }));
    if (msg.type === "SWITCH_TAB") go(tabForPath(msg.payload.path), msg.payload.path);
    if (msg.type === "OPEN_MAP") await openMap(msg.payload);
    if (msg.type === "OPEN_SETTINGS") await Linking.openSettings();
    if (msg.type === "OPEN_EXTERNAL" && /^https?:/.test(msg.payload.url)) await Linking.openURL(msg.payload.url);
    if (msg.type === "REQUEST_PUSH") {
      const token = await getPushToken().catch(() => null);
      if (token) views.current[key]?.injectJavaScript(registerDeviceScript(token, Platform.OS));
      setPermission(await pushPermission());
    }
  };

  // 우리 사이트가 아닌 주소와 카카오톡 같은 다른 앱 주소는 밖에서 연다. 페이지 안의 작은 화면(iframe)은 그대로 둔다
  const onShouldStart = (req: WebViewNavigation & { isTopFrame?: boolean }) => {
    if (opensInApp(req.url) || req.isTopFrame === false) return true;
    Linking.openURL(req.url).catch(() => {});
    return false;
  };

  const render = (key: TabKey) => {
    if (!mounted.has(key)) return null;
    return (
      <SafeAreaView edges={["top"]} style={[styles.fill, { backgroundColor: (online && tops[key]) || colors.bg }]}>
        <WebView
          ref={(r) => {
            views.current[key] = r;
          }}
          source={{ uri: WEB_URL + (paths[key] ?? TABS.find((t) => t.key === key)!.path) }}
          applicationNameForUserAgent={APP_UA}
          injectedJavaScriptBeforeContentLoaded={appStateScript(permission)}
          injectedJavaScript={pageScript(TABS.find((t) => t.key === key)!.path, TABS.map((t) => t.path))}
          sharedCookiesEnabled
          startInLoadingState
          renderLoading={() => (
            <View style={[StyleSheet.absoluteFill, styles.offline, { backgroundColor: colors.bg }]} accessibilityRole="progressbar">
              <ActivityIndicator size="large" color={colors.fg} />
              <Text style={{ color: colors.fg, fontWeight: "700" }}>불러오는 중</Text>
            </View>
          )}
          allowsBackForwardNavigationGestures
          pullToRefreshEnabled
          // 글라스 탭 바 뒤로 내용이 지나가되, 끝까지 내리면 가려지지 않게 한다
          contentInsetAdjustmentBehavior="automatic"
          // 시스템이 메모리를 비우면 흰 화면이 되므로 다시 불러온다
          onContentProcessDidTerminate={() => views.current[key]?.reload()}
          onLoadEnd={() => SplashScreen.hideAsync().catch(() => {})}
          onMessage={onMessage(key)}
          onShouldStartLoadWithRequest={onShouldStart}
          style={{ backgroundColor: colors.bg }}
        />
        {!online && (
          <View style={[StyleSheet.absoluteFill, styles.offline, { backgroundColor: colors.bg }]}>
            <Text style={[styles.offlineTitle, { color: colors.fg }]}>인터넷에 연결되어 있지 않아요</Text>
            <Text style={{ color: colors.muted }}>연결되면 자동으로 다시 불러와요.</Text>
            <Pressable style={styles.retry} onPress={() => NetInfo.refresh()}>
              <Text style={styles.retryText}>다시 시도</Text>
            </Pressable>
          </View>
        )}
      </SafeAreaView>
    );
  };

  return (
    <>
      <StatusBar style="dark" />
      <Shell tab={tab} onSelect={onSelect} render={render} />
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  offline: { alignItems: "center", justifyContent: "center", gap: 8, padding: 24 },
  offlineTitle: { fontSize: 18, fontWeight: "700" },
  retry: { marginTop: 12, backgroundColor: BRAND, borderRadius: 999, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: "#fff", fontWeight: "700" },
});
