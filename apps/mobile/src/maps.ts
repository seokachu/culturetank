import { Linking } from "react-native";
import type { WebToApp } from "./bridge";

type MapPayload = Extract<WebToApp, { type: "OPEN_MAP" }>["payload"];

// FN-022: 지도 앱 길찾기. 출발지는 지도 앱의 현재 위치(우리 앱은 위치 권한을 요청하지 않는다).
export async function openMap({ app, name, lat, lng }: MapPayload) {
  const n = encodeURIComponent(name);
  const urls = {
    kakao: [`kakaomap://route?ep=${lat},${lng}&by=PUBLICTRANSIT`, `https://map.kakao.com/link/to/${n},${lat},${lng}`],
    naver: [
      `nmap://route/public?dlat=${lat}&dlng=${lng}&dname=${n}&appname=com.seokachu.culturetank`,
      `https://map.naver.com/p/directions/-/${lng},${lat},${n}/-/transit`,
    ],
    tmap: [`tmap://route?goalx=${lng}&goaly=${lat}&goalname=${n}`, `https://www.tmap.co.kr/tmap2/mobile/route.jsp?name=${n}&lat=${lat}&lon=${lng}`],
  }[app];
  for (const url of urls) {
    if (await Linking.canOpenURL(url).catch(() => false)) return Linking.openURL(url);
  }
  return Linking.openURL(urls[urls.length - 1]);
}
