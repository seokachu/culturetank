// 기존 데이터를 지우지 않고 실제 행사만 더한다. `npm run db:real-events`
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { addRealEvents } from "./real-events";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
addRealEvents(db)
  .then((n) => console.log(`실제 행사 ${n}개 추가`))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
