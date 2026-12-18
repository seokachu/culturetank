"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { api } from "@/lib/api-client";

// 로그인 정보·관심 행사 id를 한 번만 불러와 여러 컴포넌트가 나눠 쓴다.
// 공개 화면을 캐시된 정적 HTML로 두고, 회원별 정보만 브라우저에서 채우기 위한 구조.

export type Me = { id: string; name: string | null; email: string | null; role: "USER" | "ADMIN"; agreedTerms: boolean };
type State = { loaded: boolean; user: Me | null; favoriteIds: Set<number> };

let state: State = { loaded: false, user: null, favoriteIds: new Set() };
let started = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  emit();
};

async function load() {
  try {
    const [{ user }, fav] = await Promise.all([api<{ user: Me | null }>("/api/me"), api<{ ids: number[] }>("/api/me/favorites?ids=1")]);
    set({ loaded: true, user, favoriteIds: new Set(fav.ids) });
  } catch {
    set({ loaded: true });
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (!started) {
    started = true;
    void load();
    // 다른 창(앱의 다른 탭)에서 로그인·로그아웃했을 수 있으니, 화면이 다시 보이면 새로 확인한다
    const again = () => document.visibilityState === "visible" && void load();
    window.addEventListener("focus", again);
    window.addEventListener("pageshow", again);
    document.addEventListener("visibilitychange", again);
  }
  return () => listeners.delete(cb);
}

const serverState: State = { loaded: false, user: null, favoriteIds: new Set() };

export function useMe() {
  return useSyncExternalStore(subscribe, () => state, () => serverState);
}

export function setNameLocal(name: string) {
  if (state.user) set({ user: { ...state.user, name } });
}

export function setFavoriteLocal(id: number, on: boolean) {
  const next = new Set(state.favoriteIds);
  if (on) next.add(id);
  else next.delete(id);
  set({ favoriteIds: next });
}

// 로그인(/login)과 로그아웃·탈퇴(/mypage)는 화면을 새로 받지 않고 이동하므로, 그 화면을 거친 뒤에는 다시 불러온다
let stale = false;
export function useRefreshMe() {
  const pathname = usePathname();
  useEffect(() => {
    if (stale) void load();
    stale = pathname === "/login" || pathname === "/mypage";
  }, [pathname]);
}
