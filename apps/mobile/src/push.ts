import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

/**
 * FN-080: 첫 실행 때 바로 묻지 않고, 웹이 REQUEST_PUSH를 보낼 때(관심 등록·문의 작성 직후) 권한을 요청한다.
 * 실기기 + EAS projectId가 있어야 토큰이 나온다. 없으면 null.
 */
export async function getPushToken(): Promise<string | null> {
  if (!Device.isDevice) return null;
  const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
  if (!projectId) return null;
  let { status } = await Notifications.getPermissionsAsync();
  if (status !== "granted") ({ status } = await Notifications.requestPermissionsAsync());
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
