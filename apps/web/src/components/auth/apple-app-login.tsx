"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { postToApp } from "@/lib/app-bridge";

// iOS 앱 안에서만 보이는 Apple 로그인 (FN-070). 버튼을 누르면 앱이 iOS의 Apple 로그인 창을 띄우고,
// 받은 신분 토큰을 "tank:apple" 이벤트로 돌려준다 (apps/mobile src/App.tsx)
type AppleResult = { identityToken?: string; name?: string; authorizationCode?: string; error?: "canceled" | "failed" };

const subscribe = () => () => {};
const inIosApp = () => /CultureTankApp/.test(navigator.userAgent) && /iPhone|iPad/.test(navigator.userAgent);

export function AppleAppLogin({ login, children }: { login: (identityToken: string, name: string, authorizationCode: string) => Promise<void>; children: React.ReactNode }) {
  const show = useSyncExternalStore(subscribe, inIosApp, () => false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onResult = async (e: Event) => {
      const r = (e as CustomEvent<AppleResult>).detail ?? {};
      if (!r.identityToken) {
        setBusy(false);
        if (r.error !== "canceled") setError("Apple 로그인에 실패했어요. 다시 시도해 주세요.");
        return;
      }
      try {
        await login(r.identityToken, r.name ?? "", r.authorizationCode ?? "");
      } catch (err) {
        // 로그인에 성공하면 서버가 다음 화면으로 보내며 이 오류(NEXT_REDIRECT)를 던진다
        if (err instanceof Error && err.message.includes("NEXT_REDIRECT")) throw err;
        setBusy(false);
        setError("Apple 로그인에 실패했어요. 다시 시도해 주세요.");
      }
    };
    window.addEventListener("tank:apple", onResult);
    return () => window.removeEventListener("tank:apple", onResult);
  }, [login]);

  if (!show) return null;
  return (
    <li>
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          setError(null);
          setBusy(postToApp("APPLE_LOGIN"));
        }}
        className="flex h-14 w-full items-center justify-center gap-3 rounded-full border border-[#111] bg-black text-base font-bold text-white disabled:opacity-60"
      >
        {children}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-center text-sm text-destructive">
          {error}
        </p>
      )}
    </li>
  );
}
