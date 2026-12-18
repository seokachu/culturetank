import "server-only";
import { redirect } from "next/navigation";
import { getCurrentUser, isDemo } from "@/server/session";

/** 회원 화면: 비회원은 로그인으로, 약관 동의 전이면 동의 화면으로 (FN-070-2) */
export async function pageUser(next: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (!user.agreedTermsAt) redirect(`/agreements?next=${encodeURIComponent(next)}`);
  return user;
}

/** 관리자 화면: 비회원은 로그인, 회원은 null(403 화면). 관리자 체험 계정은 볼 수 있다(FN-099) */
export async function pageAdmin(next = "/admin") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (isDemo(user)) return { ...user, demo: true as const };
  return user.role === "ADMIN" ? { ...user, demo: false as const } : null;
}
