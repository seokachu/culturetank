import "server-only";
import { connection } from "next/server";
import { auth } from "@/auth";
import { db } from "@/server/db";
import { AppError } from "@/server/errors";
import { DEMO_MESSAGE, isDemoEmail } from "@/lib/demo";

/** 로그인한 회원 (없으면 null). 탈퇴·권한 변경을 바로 반영하려고 DB에서 다시 읽는다. */
export async function getCurrentUser() {
  await connection(); // 세션은 요청마다 다르다: 미리 렌더링하지 않음
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  return db.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, image: true, role: true, notifyEvent: true, notifyInquiry: true, agreedTermsAt: true },
  });
}

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new AppError("UNAUTHORIZED", "로그인이 필요해요");
  return user;
}

/** 관리자 체험 계정인지 (FN-099) */
export function isDemo(user: { email: string | null } | null | undefined) {
  return isDemoEmail(user?.email);
}

/** FN-090: 화면과 API 둘 다에서 role=ADMIN 확인. 체험 계정은 보기만 되고 바꾸는 요청은 막는다(FN-099) */
export async function requireAdmin() {
  const user = await requireUser();
  if (isDemo(user)) throw new AppError("FORBIDDEN", DEMO_MESSAGE);
  if (user.role !== "ADMIN") throw new AppError("FORBIDDEN", "관리자만 할 수 있어요");
  return user;
}
