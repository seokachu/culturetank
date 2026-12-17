// 로컬·미리보기용 시드 데이터. `npm run db:seed` (기존 데이터를 지우고 다시 넣음)
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type InquiryCategory } from "../src/generated/prisma/client";
import { applyRealData } from "./real-data";
import { inquiries } from "./seed-data";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const inquiryCategory: Record<string, InquiryCategory> = { 대관: "RENTAL", 촬영: "FILMING", "시설 이용": "FACILITY", 행사: "EVENT", 기타: "ETC" };
const kst = (date: string, hour = 10) => new Date(`${date}T${String(hour).padStart(2, "0")}:00:00+09:00`);

async function main() {
  await db.$transaction([
    db.pushLog.deleteMany(),
    db.inquiryAnswer.deleteMany(),
    db.attachment.deleteMany(),
    db.inquiry.deleteMany(),
    db.eventFavorite.deleteMany(),
    db.event.deleteMany(),
    db.notice.deleteMany(),
    db.faq.deleteMany(),
  ]);

  const admin = await db.user.upsert({
    where: { email: "admin@dev.local" },
    update: { role: "ADMIN" },
    create: { email: "admin@dev.local", name: "테스트 관리자", role: "ADMIN", agreedTermsAt: new Date() },
  });
  const member = await db.user.upsert({
    where: { email: "member@dev.local" },
    update: {},
    create: { email: "member@dev.local", name: "테스트 회원", agreedTermsAt: new Date() },
  });

  const real = await applyRealData(db);
  const favorites = await db.event.findMany({ where: { deletedAt: null }, orderBy: { startDate: "desc" }, take: 3, select: { id: true } });
  await db.eventFavorite.createMany({ data: favorites.map((e) => ({ userId: member.id, eventId: e.id })) });

  for (const q of [...inquiries].reverse()) {
    await db.inquiry.create({
      data: {
        userId: member.id,
        category: inquiryCategory[q.category],
        title: q.title,
        content: q.content,
        status: q.status === "answered" ? "ANSWERED" : "RECEIVED",
        createdAt: kst(q.date, 14),
        ...(q.answer && { answer: { create: { content: q.answer, adminId: admin.id, createdAt: kst(q.answerDate!, 11) } } }),
      },
    });
  }

  console.log(`시드 완료: 행사 ${real.events}, 공지 ${real.notices}, FAQ ${real.faqs}, 문의 ${inquiries.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
