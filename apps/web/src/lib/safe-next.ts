const BASE = "http://site.invalid";

/** 로그인 뒤 이동할 주소. 우리 사이트 안의 주소만 허용하고 아니면 null (FN-070 처리 흐름 3) */
export function safeNext(v: unknown): string | null {
  if (typeof v !== "string" || !v.startsWith("/")) return null;
  try {
    // 브라우저는 "/\evil.com" 이나 탭이 섞인 "/⇥/evil.com" 도 바깥 주소로 읽으므로, 같은 규칙으로 풀어서 확인한다
    const url = new URL(v, BASE);
    const path = url.pathname + url.search + url.hash;
    return url.origin === BASE && !path.startsWith("//") ? path : null;
  } catch {
    return null;
  }
}
