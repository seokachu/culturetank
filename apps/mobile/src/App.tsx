import { type ComponentRef, useCallback, useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, AppState, Easing, Image, Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { WebView, type WebViewNavigation } from "react-native-webview";
import { appStateScript, pageScript, pageShownScript, parseMessage, registerDeviceScript } from "./bridge";
import { APP_UA, BRAND, TABS, WEB_URL, colors, opensInApp, tabForPath, type TabKey } from "./config";
import { openMap } from "./maps";
import { appleLoginScript } from "./apple";
import { Shell } from "./Shell";
import { getPushToken, onNotificationOpen, pushPermission, type PushPermission } from "./push";

// 앱의 시작 화면이 그려질 때까지 시스템 시작 화면을 남겨 둔다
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

  // 전체 메뉴 같은 창이 열려 있는 탭. 탭 바가 창의 아래쪽을 가리지 않게 숨긴다
  const [overlays, setOverlays] = useState<Partial<Record<TabKey, boolean>>>({});

  // 시작 화면은 첫 화면이 보이기 시작하면 걷는다. 시스템 시작 화면은 그보다 먼저 사라져서, 같은 모양을 앱이 이어서 보여 준다
  const [started, setStarted] = useState(false);
  // 내용이 한 번이라도 보인 탭
  const [shown, setShown] = useState<Partial<Record<TabKey, boolean>>>({});
  const onShown = (key: TabKey) => {
    setShown((s) => (s[key] ? s : { ...s, [key]: true }));
    setStarted(true);
  };

  useEffect(() => NetInfo.addEventListener((s) => setOnline(s.isConnected !== false)), []);

  // 인터넷이 아주 느려도 시작 화면에 갇히지 않게 한다
  useEffect(() => {
    const t = setTimeout(() => setStarted(true), 6000);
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
    if (msg.type === "PAGE_SHOWN") onShown(key);
    if (msg.type === "OVERLAY") setOverlays((o) => ({ ...o, [key]: msg.payload.open }));
    if (msg.type === "SWITCH_TAB") go(tabForPath(msg.payload.path), msg.payload.path);
    if (msg.type === "OPEN_MAP") await openMap(msg.payload);
    if (msg.type === "APPLE_LOGIN") views.current[key]?.injectJavaScript(await appleLoginScript());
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
          injectedJavaScriptBeforeContentLoaded={appStateScript(permission) + pageShownScript}
          injectedJavaScript={pageScript(TABS.find((t) => t.key === key)!.path, TABS.map((t) => t.path))}
          sharedCookiesEnabled
          allowsBackForwardNavigationGestures
          pullToRefreshEnabled
          // 글라스 탭 바 뒤로 내용이 지나가되, 끝까지 내리면 가려지지 않게 한다
          contentInsetAdjustmentBehavior="automatic"
          // 시스템이 메모리를 비우면 흰 화면이 되므로 다시 불러온다
          onContentProcessDidTerminate={() => views.current[key]?.reload()}
          onLoadEnd={() => onShown(key)}
          onMessage={onMessage(key)}
          onShouldStartLoadWithRequest={onShouldStart}
          style={{ backgroundColor: colors.bg }}
        />
        {!shown[key] && <Waiting />}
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
      <Shell tab={tab} barHidden={online && !!overlays[tab]} onSelect={onSelect} render={render} />
      {!started && online && (
        <View style={[StyleSheet.absoluteFill, styles.offline, { backgroundColor: colors.bg }]}>
          <Image source={require("../assets/splash-icon.png")} style={styles.splash} fadeDuration={0} onLoadEnd={() => SplashScreen.hideAsync().catch(() => {})} />
        </View>
      )}
    </>
  );
}

/** 새 탭의 첫 응답을 기다리는 동안의 팝 스켈레톤(웹 pop.css .bone과 같은 모양). 페이지가 보이면 웹 스켈레톤이 이어받는다 */
function Waiting() {
  const sweep = useRef(new Animated.Value(0)).current;
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let loops: Animated.CompositeAnimation[] = [];
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce) return;
      loops = [
        Animated.loop(Animated.timing(sweep, { toValue: 1, duration: 1400, easing: Easing.bezier(0.5, 0, 0.3, 1), useNativeDriver: true })),
        Animated.loop(
          Animated.sequence([
            Animated.timing(bob, { toValue: 1, duration: 500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
            Animated.timing(bob, { toValue: 0, duration: 500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          ]),
        ),
      ];
      loops.forEach((l) => l.start());
    });
    return () => loops.forEach((l) => l.stop());
  }, [sweep, bob]);
  const bone = (style: object, bg?: string) => <Bone sweep={sweep} style={style} bg={bg} />;
  return (
    <SafeAreaView edges={["top"]} style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg }]} pointerEvents="none" accessibilityRole="progressbar" accessibilityLabel="불러오는 중">
      <View style={styles.waiting}>
        <View style={styles.waitTop}>
          {bone({ height: 30, width: 140 })}
          <Animated.View
            style={[
              styles.tank,
              { transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }, { rotate: bob.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "-6deg"] }) }] },
            ]}
          >
            <View style={styles.tankBar} />
          </Animated.View>
        </View>
        <View style={styles.hero}>
          {bone({ height: 30, width: "70%" }, ON_COLOR)}
          {bone({ height: 18, width: "90%" }, ON_COLOR)}
          {bone({ height: 18, width: "60%" }, ON_COLOR)}
        </View>
        {bone({ height: 18 })}
        {bone({ height: 18, width: "75%" })}
        <View style={styles.chips}>
          {bone({ flex: 1, height: 34 }, "#2fc9ae")}
          {bone({ flex: 1, height: 34 }, "#ffd83d")}
          {bone({ flex: 1, height: 34 }, "#5b8cff")}
        </View>
      </View>
    </SafeAreaView>
  );
}

const ON_COLOR = "rgba(255,255,255,0.55)";
const SWEEP_W = 160;

/** 검정 테두리 알약 위로 노란 빛이 지나간다 */
function Bone({ sweep, style, bg = "#f1e9d8" }: { sweep: Animated.Value; style: object; bg?: string }) {
  const [w, setW] = useState(0);
  return (
    <View style={[styles.bone, { backgroundColor: bg }, style]} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {w > 0 && (
        <Animated.View style={[styles.sweep, { transform: [{ translateX: sweep.interpolate({ inputRange: [0, 1], outputRange: [-SWEEP_W, w] }) }] }]}>
          <View style={{ flex: 3, backgroundColor: "rgba(255,216,61,0.9)" }} />
          <View style={{ flex: 1, backgroundColor: "rgba(255,255,255,0.85)" }} />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  offline: { alignItems: "center", justifyContent: "center", gap: 8, padding: 24 },
  splash: { width: 160, height: 160, resizeMode: "contain" },
  waiting: { padding: 18, gap: 12 },
  waitTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  tank: { width: 50, height: 50, borderRadius: 25, borderWidth: 3, borderColor: "#111", backgroundColor: "#ffd83d", shadowColor: "#111", shadowOffset: { width: 3, height: 3 }, shadowOpacity: 1, shadowRadius: 0, elevation: 3 },
  tankBar: { position: "absolute", left: 8, right: 8, top: 10, height: 7, borderRadius: 4, backgroundColor: "#111" },
  hero: { gap: 10, padding: 18, marginBottom: 6, borderWidth: 3, borderColor: "#111", borderRadius: 24, backgroundColor: "#ff6f9c", shadowColor: "#111", shadowOffset: { width: 5, height: 5 }, shadowOpacity: 1, shadowRadius: 0, elevation: 4 },
  chips: { flexDirection: "row", gap: 8, marginTop: 8 },
  bone: { overflow: "hidden", borderWidth: 2.5, borderColor: "#111", borderRadius: 999 },
  sweep: { position: "absolute", top: 0, bottom: 0, left: 0, width: SWEEP_W, flexDirection: "row", opacity: 0.9 },
  offlineTitle: { fontSize: 18, fontWeight: "700" },
  retry: { marginTop: 12, backgroundColor: BRAND, borderRadius: 999, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: "#fff", fontWeight: "700" },
});
