// 예시 행사·공지·FAQ를 실제 데이터로 바꾼다. 회원과 문의는 그대로 둔다. `npm run db:real-data`
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { applyRealData } from "./real-data";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
applyRealData(db)
  .then((n) => console.log(`추가: 행사 ${n.events}, 공지 ${n.notices}, FAQ ${n.faqs}`))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
