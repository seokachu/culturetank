"use server";

import { signOut } from "@/auth";

/** FN-071 로그아웃. 이동은 화면에서 새로 불러오며 한다(앱 웹뷰에 이전 화면이 남지 않게) */
export async function logout() {
  await signOut({ redirect: false });
}
