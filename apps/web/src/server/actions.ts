"use server";

import { signOut } from "@/auth";

/** FN-071 로그아웃 */
export async function logout() {
  await signOut({ redirectTo: "/" });
}
