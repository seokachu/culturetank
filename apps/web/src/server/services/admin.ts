import "server-only";
import { revalidateTag } from "next/cache";
import { db } from "@/server/db";
import { AppError } from "@/server/errors";
import type { CurrentUser } from "@/server/session";
import { eventInput, faqInput, noticeInput } from "@/lib/validation";
import { fromDateString, todayKST } from "@/lib/dates";
import { claimAttachments } from "@/server/services/uploads";

const expire = (...tags: string[]) => tags.forEach((t) => revalidateTag(t, { expire: 0 }));
const MAX_PINNED = 3;

async function checkPinnedLimit(excludeId?: number) {
  const pinned = await db.notice.count({ where: { isPinned: true, deletedAt: null, ...(excludeId && { NOT: { id: excludeId } }) } });
  if (pinned >= MAX_PINNED) throw new AppError("CONFLICT", "고정 공지는 3개까지예요", "isPinned");
}

// ---- 공지 (API-100~102) ----
export async function createNotice(admin: CurrentUser, raw: unknown) {
  const input = noticeInput.parse(raw);
  if (input.isPinned) await checkPinnedLimit();
  const ids = await claimAttachments(admin.id, input.attachmentIds);
  const n = await db.notice.create({
    data: { title: input.title, content: input.content, isPinned: input.isPinned, authorId: admin.id, attachments: { connect: ids.map((id) => ({ id })) } },
  });
  expire("notices");
  return { id: n.id };
}

export async function updateNotice(admin: CurrentUser, id: number, raw: unknown) {
  const input = noticeInput.partial().parse(raw);
  const n = await db.notice.findFirst({ where: { id, deletedAt: null } });
  if (!n) throw new AppError("NOT_FOUND", "공지를 찾을 수 없어요");
  if (input.isPinned && !n.isPinned) await checkPinnedLimit(id);
  const ids = input.attachmentIds ? await claimAttachments(admin.id, input.attachmentIds) : [];
  await db.notice.update({
    where: { id },
    data: { title: input.title, content: input.content, isPinned: input.isPinned, ...((input.title !== undefined || input.content !== undefined) && { isEdited: true }), attachments: { connect: ids.map((x) => ({ id: x })) } },
  });
  expire("notices", `notice-${id}`);
  return { id };
}

export async function deleteNotice(id: number) {
  const r = await db.notice.updateMany({ where: { id, deletedAt: null }, data: { deletedAt: new Date(), isPinned: false } });
  if (r.count === 0) throw new AppError("NOT_FOUND", "공지를 찾을 수 없어요");
  expire("notices", `notice-${id}`);
}

export async function adminGetNotice(id: number) {
  const n = await db.notice.findFirst({ where: { id, deletedAt: null }, include: { attachments: { select: { id: true, fileName: true, size: true } } } });
  if (!n) throw new AppError("NOT_FOUND", "공지를 찾을 수 없어요");
  return n;
}

// ---- 행사 (API-110~112) ----
function eventData(input: ReturnType<typeof eventInput.parse>) {
  return { ...input, startDate: fromDateString(input.startDate), endDate: fromDateString(input.endDate) };
}

export async function createEvent(raw: unknown) {
  const e = await db.event.create({ data: eventData(eventInput.parse(raw)) });
  expire("events");
  return { id: e.id };
}

export async function updateEvent(id: number, raw: unknown) {
  const exists = await db.event.findFirst({ where: { id, deletedAt: null }, select: { id: true } });
  if (!exists) throw new AppError("NOT_FOUND", "행사를 찾을 수 없어요");
  await db.event.update({ where: { id }, data: { ...eventData(eventInput.parse(raw)), isEdited: true } });
  expire("events", `event-${id}`);
  return { id };
}

export async function deleteEvent(id: number) {
  const r = await db.event.updateMany({ where: { id, deletedAt: null }, data: { deletedAt: new Date() } });
  if (r.count === 0) throw new AppError("NOT_FOUND", "행사를 찾을 수 없어요");
  expire("events", `event-${id}`);
}

// ---- FAQ (API-120~123) ----
export async function createFaq(raw: unknown) {
  const input = faqInput.parse(raw);
  const last = await db.faq.aggregate({ where: { category: input.category }, _max: { sortOrder: true } });
  const f = await db.faq.create({ data: { ...input, sortOrder: (last._max.sortOrder ?? 0) + 1 } });
  expire("faqs");
  return f;
}

export async function updateFaq(id: number, raw: unknown) {
  const input = faqInput.partial().parse(raw);
  const f = await db.faq.update({ where: { id }, data: input }).catch(() => null);
  if (!f) throw new AppError("NOT_FOUND", "FAQ를 찾을 수 없어요");
  expire("faqs");
  return f;
}

export async function deleteFaq(id: number) {
  const r = await db.faq.deleteMany({ where: { id } });
  if (r.count === 0) throw new AppError("NOT_FOUND", "FAQ를 찾을 수 없어요");
  expire("faqs");
}

/** 같은 분류 안에서 위·아래 칸과 순서를 맞바꾼다 */
export async function moveFaq(id: number, direction: "up" | "down") {
  const f = await db.faq.findUnique({ where: { id } });
  if (!f) throw new AppError("NOT_FOUND", "FAQ를 찾을 수 없어요");
  const list = await db.faq.findMany({ where: { category: f.category }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  const i = list.findIndex((x) => x.id === id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (j < 0 || j >= list.length) return { moved: false };
  const reordered = [...list];
  [reordered[i], reordered[j]] = [reordered[j], reordered[i]];
  await db.$transaction(reordered.map((x, k) => db.faq.update({ where: { id: x.id }, data: { sortOrder: k + 1 } })));
  expire("faqs");
  return { moved: true };
}

// ---- 대시보드 (API-130) ----
export async function dashboard() {
  const today = fromDateString(todayKST());
  const [unansweredInquiries, ongoingEvents, upcomingEvents, members] = await Promise.all([
    db.inquiry.count({ where: { status: "RECEIVED" } }),
    db.event.count({ where: { deletedAt: null, startDate: { lte: today }, endDate: { gte: today } } }),
    db.event.count({ where: { deletedAt: null, startDate: { gt: today } } }),
    db.user.count(),
  ]);
  return { unansweredInquiries, ongoingEvents, upcomingEvents, members };
}

export async function adminFavoriteCount(eventId: number) {
  return db.eventFavorite.count({ where: { eventId } });
}
