import { type ComponentRef, useCallback, useEffect, useRef, useState } from "react";
import { AppState, Linking, Pressable, StyleSheet, Text, useColorScheme, View } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { WebView, type WebViewNavigation } from "react-native-webview";
import { appStateScript, parseMessage, registerDeviceScript } from "./bridge";
import { APP_UA, BRAND, TABS, WEB_ORIGIN, WEB_URL, tabForPath, type TabKey } from "./config";
import { openMap } from "./maps";
import { getPushToken, onNotificationOpen, pushPermission, type PushPermission } from "./push";

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

function Main() {
  const dark = useColorScheme() === "dark";
  const colors = dark ? { bg: "#181415", fg: "#f4eff0", muted: "#9a8f92", border: "#2e2729" } : { bg: "#ffffff", fg: "#1f1a1b", muted: "#7a6f72", border: "#ece6e7" };

  const [tab, setTab] = useState<TabKey>("home");
  // 한 번 연 탭은 웹뷰를 유지해 스크롤·입력 상태를 지킨다
  const [mounted, setMounted] = useState<Set<TabKey>>(() => new Set<TabKey>(["home"]));
  const [online, setOnline] = useState(true);
  type WebViewRef = ComponentRef<typeof WebView>;
  const views = useRef<Partial<Record<TabKey, WebViewRef | null>>>({});
  const [paths, setPaths] = useState<Partial<Record<TabKey, string>>>({});

  useEffect(() => NetInfo.addEventListener((s) => setOnline(s.isConnected !== false)), []);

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

  const onPressTab = (key: TabKey) => {
    if (key === tab) {
      // 같은 탭을 다시 누르면 탭의 첫 화면으로
      const root = TABS.find((t) => t.key === key)!.path;
      views.current[key]?.injectJavaScript(`location.assign(${JSON.stringify(root)});true;`);
    } else go(key);
  };

  const onMessage = (key: TabKey) => async (e: { nativeEvent: { data: string } }) => {
    const msg = parseMessage(e.nativeEvent.data);
    if (!msg) return;
    if (msg.type === "OPEN_MAP") await openMap(msg.payload);
    if (msg.type === "OPEN_SETTINGS") await Linking.openSettings();
    if (msg.type === "OPEN_EXTERNAL" && /^https?:/.test(msg.payload.url)) await Linking.openURL(msg.payload.url);
    if (msg.type === "REQUEST_PUSH") {
      const token = await getPushToken().catch(() => null);
      if (token) views.current[key]?.injectJavaScript(registerDeviceScript(token));
      setPermission(await pushPermission());
    }
  };

  // 우리 사이트가 아닌 주소는 외부 브라우저로 연다
  const onShouldStart = (req: WebViewNavigation) => {
    if (req.url.startsWith(WEB_ORIGIN) || req.url.startsWith("about:")) return true;
    Linking.openURL(req.url).catch(() => {});
    return false;
  };

  return (
    <SafeAreaView edges={["top"]} style={[styles.fill, { backgroundColor: colors.bg }]}>
      <StatusBar style={dark ? "light" : "dark"} />
      <View style={styles.fill}>
        {TABS.filter((t) => mounted.has(t.key)).map((t) => (
          <View key={t.key} style={[StyleSheet.absoluteFill, { display: t.key === tab ? "flex" : "none" }]}>
            <WebView
              ref={(r) => {
                views.current[t.key] = r;
              }}
              source={{ uri: WEB_URL + (paths[t.key] ?? t.path) }}
              applicationNameForUserAgent={APP_UA}
              injectedJavaScriptBeforeContentLoaded={appStateScript(permission)}
              sharedCookiesEnabled
              allowsBackForwardNavigationGestures
              pullToRefreshEnabled
              onMessage={onMessage(t.key)}
              onShouldStartLoadWithRequest={onShouldStart}
              style={{ backgroundColor: colors.bg }}
            />
          </View>
        ))}
        {!online && (
          <View style={[StyleSheet.absoluteFill, styles.offline, { backgroundColor: colors.bg }]}>
            <Text style={[styles.offlineTitle, { color: colors.fg }]}>인터넷에 연결되어 있지 않아요</Text>
            <Text style={{ color: colors.muted }}>연결되면 자동으로 다시 불러와요.</Text>
            <Pressable style={styles.retry} onPress={() => NetInfo.refresh()}>
              <Text style={styles.retryText}>다시 시도</Text>
            </Pressable>
          </View>
        )}
      </View>
      <SafeAreaView edges={["bottom"]} style={[styles.tabBar, { backgroundColor: colors.bg, borderTopColor: colors.border }]}>
        {TABS.map((t) => {
          const active = t.key === tab;
          return (
            <Pressable
              key={t.key}
              style={styles.tab}
              onPress={() => onPressTab(t.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={t.label}
            >
              <Text style={[styles.tabIcon, { color: active ? BRAND : colors.muted }]}>{t.icon}</Text>
              <Text style={[styles.tabLabel, { color: active ? BRAND : colors.muted }]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </SafeAreaView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  tabBar: { flexDirection: "row", borderTopWidth: StyleSheet.hairlineWidth },
  tab: { flex: 1, alignItems: "center", paddingVertical: 8, gap: 2 },
  tabIcon: { fontSize: 18 },
  tabLabel: { fontSize: 11, fontWeight: "600" },
  offline: { alignItems: "center", justifyContent: "center", gap: 8, padding: 24 },
  offlineTitle: { fontSize: 18, fontWeight: "700" },
  retry: { marginTop: 12, backgroundColor: BRAND, borderRadius: 999, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: "#fff", fontWeight: "700" },
});
