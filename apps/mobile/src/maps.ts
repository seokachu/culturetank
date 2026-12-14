import { Linking } from "react-native";
import type { WebToApp } from "./bridge";

type MapPayload = Extract<WebToApp, { type: "OPEN_MAP" }>["payload"];

// FN-022: 지도 앱 길찾기. 출발지는 지도 앱의 현재 위치(우리 앱은 위치 권한을 요청하지 않는다).
export async function openMap({ app, name, lat, lng }: MapPayload) {
  const n = encodeURIComponent(name);
  const urls = {
    apple: [`maps://?daddr=${lat},${lng}&q=${n}`, `https://maps.apple.com/?daddr=${lat},${lng}&q=${n}`],
    kakao: [`kakaomap://route?ep=${lat},${lng}&by=PUBLICTRANSIT`, `https://map.kakao.com/link/to/${n},${lat},${lng}`],
    naver: [
      `nmap://route/public?dlat=${lat}&dlng=${lng}&dname=${n}&appname=com.culturetank.app`,
      `https://map.naver.com/p/directions/-/${lng},${lat},${n}/-/transit`,
    ],
  }[app];
  for (const url of urls) {
    if (await Linking.canOpenURL(url).catch(() => false)) return Linking.openURL(url);
  }
  return Linking.openURL(urls[urls.length - 1]);
}
