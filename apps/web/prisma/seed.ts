// 로컬·미리보기용 시드 데이터. `npm run db:seed` (기존 데이터를 지우고 다시 넣음)
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type FaqCategory, type InquiryCategory } from "../src/generated/prisma/client";
import { addRealEvents } from "./real-events";
import { events, faqs, inquiries, notices } from "./seed-data";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const faqCategory: Record<string, FaqCategory> = { 이용: "USAGE", 대관: "RENTAL", 시설: "FACILITY", 기타: "ETC" };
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

  for (const e of events) {
    await db.event.create({
      data: {
        id: e.id,
        title: e.title,
        startDate: new Date(`${e.startDate}T00:00:00Z`),
        endDate: new Date(`${e.endDate}T00:00:00Z`),
        time: e.time,
        place: e.place,
        target: e.target,
        fee: e.fee,
        contact: e.contact,
        imageUrl: e.image,
        content: [e.summary, ...e.content].join("\n\n"),
        createdAt: kst(e.startDate),
      },
    });
  }
  await db.eventFavorite.createMany({ data: [1, 3, 6].map((eventId) => ({ userId: member.id, eventId })) });

  for (const n of notices) {
    await db.notice.create({
      data: { id: n.id, title: n.title, content: n.content.join("\n\n"), isPinned: n.pinned, viewCount: n.views, authorId: admin.id, createdAt: kst(n.date) },
    });
  }

  let order = 0;
  for (const f of faqs) {
    await db.faq.create({ data: { category: faqCategory[f.category], question: f.question, answer: f.answer, sortOrder: ++order } });
  }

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

  // id를 직접 넣었으므로 자동 증가 값을 맞춘다
  for (const t of ["Event", "Notice"]) {
    await db.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('"${t}"', 'id'), (SELECT MAX(id) FROM "${t}"))`);
  }
  const real = await addRealEvents(db);
  console.log(`시드 완료: 행사 ${events.length + real}, 공지 ${notices.length}, FAQ ${faqs.length}, 문의 ${inquiries.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
