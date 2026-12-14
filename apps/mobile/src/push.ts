import Constants from "expo-constants";
import * as Device from "expo-device";
import { Alert } from "react-native";
import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export type PushPermission = "granted" | "denied" | "undetermined";

export async function pushPermission(): Promise<PushPermission> {
  const { status } = await Notifications.getPermissionsAsync();
  return status as PushPermission;
}

/** iOS 권한 팝업 전에 이유를 먼저 설명한다 (FN-080) */
function explain(): Promise<boolean> {
  return new Promise((resolve) =>
    Alert.alert("알림을 받아 볼까요?", "관심 행사가 시작하기 전날과 문의에 답변이 달렸을 때 알려 드려요.", [
      { text: "나중에", style: "cancel", onPress: () => resolve(false) },
      { text: "알림 받기", onPress: () => resolve(true) },
    ]),
  );
}

/**
 * FN-080: 첫 실행 때 바로 묻지 않고, 웹이 REQUEST_PUSH를 보낼 때(관심 등록·문의 작성 직후) 묻는다.
 * 이미 거부했으면 다시 묻지 않는다(알림 설정 화면에서 iOS 설정으로 안내).
 * 실기기 + EAS projectId가 있어야 토큰이 나온다. 없으면 null.
 */
export async function getPushToken(): Promise<string | null> {
  if (!Device.isDevice) return null;
  const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
  if (!projectId) return null;
  let { status, canAskAgain } = await Notifications.getPermissionsAsync();
  if (status === "denied" || (status !== "granted" && !canAskAgain)) return null;
  if (status !== "granted") {
    if (!(await explain())) return null;
    ({ status } = await Notifications.requestPermissionsAsync());
  }
  if (status !== "granted") return null;
  const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
  return data;
}

/** 알림을 누르면 data.url(예: /event/7)을 연다 (ADR-0009) */
export function onNotificationOpen(open: (path: string) => void) {
  const handle = (r: Notifications.NotificationResponse | null) => {
    const url = r?.notification.request.content.data?.url;
    if (typeof url === "string" && url.startsWith("/")) open(url);
  };
  handle(Notifications.getLastNotificationResponse());
  const sub = Notifications.addNotificationResponseReceivedListener(handle);
  return () => sub.remove();
}
