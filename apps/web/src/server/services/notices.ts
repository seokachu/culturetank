import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/server/db";
import { isNew, toKSTDate } from "@/lib/dates";
import type { Prisma } from "@/generated/prisma/client";

export const NOTICE_PAGE_SIZE = 10;

const fileSelect = { id: true, fileName: true, size: true, mimeType: true } as const;

/** API-001 / FN-030: 고정 공지(최대 3개) 먼저, 나머지 최신순. 검색 시 고정 공지도 대상 */
export async function listNotices({ keyword, page = 1, pageSize = NOTICE_PAGE_SIZE }: { keyword?: string; page?: number; pageSize?: number } = {}) {
  "use cache";
  cacheTag("notices");
  cacheLife("minutes");

  const where: Prisma.NoticeWhereInput = {
    deletedAt: null,
    ...(keyword && { OR: [{ title: { contains: keyword, mode: "insensitive" } }, { content: { contains: keyword, mode: "insensitive" } }] }),
  };
  const [total, rows] = await Promise.all([
    db.notice.count({ where }),
    db.notice.findMany({
      where,
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: { id: true, title: true, isPinned: true, viewCount: true, createdAt: true, _count: { select: { attachments: true } } },
    }),
  ]);
  return {
    items: rows.map((n) => ({
      id: n.id,
      title: n.title,
      isPinned: n.isPinned,
      viewCount: n.viewCount,
      date: toKSTDate(n.createdAt),
      isNew: isNew(toKSTDate(n.createdAt)),
      hasFiles: n._count.attachments > 0,
    })),
    page,
    pageSize,
    total,
  };
}

/** API-002 (조회수는 incrementNoticeView에서 따로 올림) */
export async function getNotice(id: number) {
  "use cache";
  cacheTag("notices", `notice-${id}`);
  cacheLife("minutes");

  const n = await db.notice.findFirst({ where: { id, deletedAt: null }, include: { attachments: { select: fileSelect } } });
  if (!n) return null;

  const order = [{ isPinned: "desc" as const }, { createdAt: "desc" as const }];
  const all = await db.notice.findMany({ where: { deletedAt: null }, orderBy: order, select: { id: true, title: true } });
  const i = all.findIndex((x) => x.id === id);
  return {
    id: n.id,
    title: n.title,
    content: n.content,
    isPinned: n.isPinned,
    viewCount: n.viewCount,
    date: toKSTDate(n.createdAt),
    files: n.attachments,
    prev: all[i - 1] ?? null,
    next: all[i + 1] ?? null,
  };
}

export async function incrementNoticeView(id: number) {
  const r = await db.notice.updateMany({ where: { id, deletedAt: null }, data: { viewCount: { increment: 1 } } });
  return r.count > 0;
}

export async function noticeIds() {
  "use cache";
  cacheTag("notices");
  const rows = await db.notice.findMany({ where: { deletedAt: null }, select: { id: true } });
  return rows.map((r) => r.id);
}
