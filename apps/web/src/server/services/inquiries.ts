import "server-only";
import { db } from "@/server/db";
import { AppError } from "@/server/errors";
import type { CurrentUser } from "@/server/session";
import { inquiryCreateInput, inquiryInput, answerInput } from "@/lib/validation";
import { claimAttachments } from "@/server/services/uploads";
import { rateLimit } from "@/server/rate-limit";
import { sendPush } from "@/server/services/push";
import { toKSTDate } from "@/lib/dates";
import type { InquiryCategory, InquiryStatus, Prisma } from "@/generated/prisma/client";

const detailInclude = {
  answer: true,
  attachments: { select: { id: true, fileName: true, size: true, mimeType: true } },
  user: { select: { name: true, email: true } },
} satisfies Prisma.InquiryInclude;

function toDetail(q: Prisma.InquiryGetPayload<{ include: typeof detailInclude }>) {
  return {
    id: q.id,
    category: q.category,
    title: q.title,
    content: q.content,
    status: q.status,
    date: toKSTDate(q.createdAt),
    author: q.user.name ?? q.user.email ?? "회원",
    files: q.attachments,
    answer: q.answer ? { content: q.answer.content, date: toKSTDate(q.answer.createdAt), updated: q.answer.updatedAt.getTime() - q.answer.createdAt.getTime() > 1000 } : null,
  };
}
export type InquiryDetail = ReturnType<typeof toDetail>;

/** API-040: 같은 idempotency key로 다시 오면 처음 만든 문의를 돌려준다 */
const recentKeys = new Map<string, number>();

export async function createInquiry(user: CurrentUser, raw: unknown, idempotencyKey?: string | null) {
  const cacheKey = idempotencyKey ? `${user.id}:${idempotencyKey}` : null;
  if (cacheKey && recentKeys.has(cacheKey)) return { id: recentKeys.get(cacheKey)! };

  const input = inquiryCreateInput.parse(raw);
  await rateLimit(`inquiry:${user.id}`, (since) => db.inquiry.count({ where: { userId: user.id, createdAt: { gte: since } } }));
  const attachmentIds = await claimAttachments(user.id, input.attachmentIds);
  const q = await db.inquiry.create({
    data: {
      userId: user.id,
      category: input.category,
      title: input.title,
      content: input.content,
      attachments: { connect: attachmentIds.map((id) => ({ id })) },
    },
  });
  if (cacheKey) recentKeys.set(cacheKey, q.id);
  return { id: q.id };
}

/** API-042 */
export async function listMyInquiries(user: CurrentUser, page = 1, pageSize = 10) {
  const where = { userId: user.id };
  const [total, rows] = await Promise.all([
    db.inquiry.count({ where }),
    db.inquiry.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize }),
  ]);
  return { items: rows.map((q) => ({ id: q.id, category: q.category, title: q.title, status: q.status, date: toKSTDate(q.createdAt) })), page, pageSize, total };
}

/** API-043: 남의 문의는 존재 여부도 알리지 않고 404 */
export async function getMyInquiry(user: CurrentUser, id: number) {
  const q = await db.inquiry.findFirst({ where: { id, userId: user.id }, include: detailInclude });
  if (!q) throw new AppError("NOT_FOUND", "문의를 찾을 수 없어요");
  return toDetail(q);
}

async function ownReceived(user: CurrentUser, id: number) {
  const q = await db.inquiry.findFirst({ where: { id, userId: user.id } });
  if (!q) throw new AppError("NOT_FOUND", "문의를 찾을 수 없어요");
  if (q.status !== "RECEIVED") throw new AppError("CONFLICT", "답변이 달린 문의는 바꿀 수 없어요");
  return q;
}

/** API-044 */
export async function updateMyInquiry(user: CurrentUser, id: number, raw: unknown) {
  await ownReceived(user, id);
  const input = inquiryInput.partial().parse(raw);
  const r = await db.inquiry.updateMany({
    where: { id, userId: user.id, status: "RECEIVED" },
    data: { category: input.category, title: input.title, content: input.content },
  });
  if (r.count === 0) throw new AppError("CONFLICT", "답변이 달린 문의는 바꿀 수 없어요");
  return { id };
}

/** API-045 */
export async function deleteMyInquiry(user: CurrentUser, id: number) {
  await ownReceived(user, id);
  await db.inquiry.delete({ where: { id } });
}

// ---- 관리자 ----

/** API-103 / FN-094: 기본은 오래된 미답변 순 */
export async function adminListInquiries({ status, category, page = 1, pageSize = 20 }: { status?: InquiryStatus; category?: InquiryCategory; page?: number; pageSize?: number }) {
  const where: Prisma.InquiryWhereInput = { ...(status && { status }), ...(category && { category }) };
  const [total, rows] = await Promise.all([
    db.inquiry.count({ where }),
    db.inquiry.findMany({
      where,
      orderBy: [{ status: "asc" }, { createdAt: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);
  return {
    items: rows.map((q) => ({ id: q.id, category: q.category, title: q.title, status: q.status, date: toKSTDate(q.createdAt), author: q.user.name ?? q.user.email ?? "회원" })),
    page,
    pageSize,
    total,
  };
}

/** API-105 */
export async function adminGetInquiry(id: number) {
  const q = await db.inquiry.findUnique({ where: { id }, include: detailInclude });
  if (!q) throw new AppError("NOT_FOUND", "문의를 찾을 수 없어요");
  return toDetail(q);
}

/** API-104: 답변 등록·수정. 처음 등록할 때만 FN-083 알림, 알림 실패는 무시 */
export async function answerInquiry(admin: CurrentUser, id: number, raw: unknown) {
  const { content } = answerInput.parse(raw);
  const q = await db.inquiry.findUnique({ where: { id }, include: { answer: true } });
  if (!q) throw new AppError("NOT_FOUND", "문의를 찾을 수 없어요");
  const first = !q.answer;
  await db.$transaction([
    db.inquiryAnswer.upsert({ where: { inquiryId: id }, create: { inquiryId: id, adminId: admin.id, content }, update: { content, adminId: admin.id } }),
    db.inquiry.update({ where: { id }, data: { status: "ANSWERED" } }),
  ]);
  if (first) {
    const user = await db.user.findUnique({ where: { id: q.userId }, select: { notifyInquiry: true } });
    if (user?.notifyInquiry) {
      await sendPush(q.userId, { type: "INQUIRY_ANSWERED", inquiryId: id, title: "문의에 답변이 등록되었어요", body: q.title, url: `/mypage/inquiry/${id}` }).catch((e) =>
        console.error("답변 알림 실패", e),
      );
    }
  }
  return { id, notified: first };
}
