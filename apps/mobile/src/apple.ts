import * as AppleAuthentication from "expo-apple-authentication";

// Apple 로그인 (FN-070). iOS의 Apple 로그인 창을 띄우고, 결과를 웹 로그인 화면에 돌려준다 (웹 components/auth/apple-app-login.tsx)
export async function appleLoginScript() {
  let detail: { identityToken?: string; name?: string; authorizationCode?: string; error?: "canceled" | "failed" };
  try {
    const r = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
    });
    const name = [r.fullName?.familyName, r.fullName?.givenName].filter(Boolean).join("");
    detail = r.identityToken ? { identityToken: r.identityToken, name, authorizationCode: r.authorizationCode ?? undefined } : { error: "failed" };
  } catch (e) {
    detail = { error: (e as { code?: string }).code === "ERR_REQUEST_CANCELED" ? "canceled" : "failed" };
  }
  return `window.dispatchEvent(new CustomEvent("tank:apple",{detail:${JSON.stringify(detail)}}));true;`;
}
