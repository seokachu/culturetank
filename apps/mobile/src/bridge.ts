// 웹 ↔ 앱 메시지 (ADR-0008). 모두 { type, payload } 한 가지 형식.
// 웹 → 앱: REQUEST_PUSH, OPEN_MAP, OPEN_EXTERNAL, OPEN_SETTINGS
// 아래 pageScript → 앱: SWITCH_TAB, TOP_COLOR
// 앱 → 웹: window.CultureTankApp.pushPermission (알림 권한 상태)
// 앱 → 웹: 앱이 직접 API-060을 호출하는 스크립트를 웹뷰에 주입한다(같은 출처라 세션 쿠키가 붙는다).
export type WebToApp =
  | { type: "REQUEST_PUSH" }
  | { type: "OPEN_MAP"; payload: { app: "kakao" | "naver" | "tmap"; name: string; lat: number; lng: number } }
  | { type: "OPEN_EXTERNAL"; payload: { url: string } }
  | { type: "OPEN_SETTINGS" }
  | { type: "SWITCH_TAB"; payload: { path: string } }
  | { type: "TOP_COLOR"; payload: { color: string } };

export function parseMessage(data: string): WebToApp | null {
  try {
    const m = JSON.parse(data);
    if (m && typeof m.type === "string") return m as WebToApp;
  } catch {}
  return null;
}

/** 웹뷰 안에서 기기 토큰을 등록하는 스크립트 */
export function registerDeviceScript(token: string, platform: string) {
  const body = JSON.stringify({ token, platform });
  return `fetch("/api/me/devices",{method:"PUT",credentials:"include",headers:{"Content-Type":"application/json"},body:${JSON.stringify(body)}}).catch(function(){});true;`;
}

/** 웹이 읽는 앱 상태 (웹 src/lib/app-bridge.ts appPushPermission) */
export function appStateScript(pushPermission: string) {
  return `window.CultureTankApp=Object.assign(window.CultureTankApp||{},{pushPermission:${JSON.stringify(pushPermission)}});true;`;
}

/**
 * 페이지마다 넣는 스크립트
 * - 다른 탭의 첫 화면으로 가는 링크(로고, 메뉴)를 누르면 그 자리에서 열지 않고 앱의 탭을 바꾼다
 * - 화면 맨 위의 바탕색을 알려 준다. 시간 표시 줄을 같은 색으로 칠한다
 */
export function pageScript(tabPath: string, tabPaths: string[]) {
  return `(function(){
  if(window.__tankPage)return;window.__tankPage=1;
  var send=function(type,payload){window.ReactNativeWebView.postMessage(JSON.stringify({type:type,payload:payload}))};
  var others=${JSON.stringify(tabPaths.filter((p) => p !== tabPath))};
  document.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest("a[href]");
    if(!a||a.origin!==location.origin||a.search||a.hash||others.indexOf(a.pathname)<0)return;
    e.preventDefault();e.stopPropagation();send("SWITCH_TAB",{path:a.pathname});
  },true);
  var last="";
  setInterval(function(){
    if(document.hidden)return;
    for(var el=document.elementFromPoint(2,2);el;el=el.parentElement){
      var c=getComputedStyle(el).backgroundColor;
      if(/^rgb\\(/.test(c)){if(c!==last){last=c;send("TOP_COLOR",{color:c})}return}
    }
    if(last){last="";send("TOP_COLOR",{color:""})}
  },250);
})();true;`;
}
