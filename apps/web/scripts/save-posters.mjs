// 서울시 행사 포스터를 public/images/posters 에 저장한다 (FN-096).
// 서울시 서버가 배포 서버(Vercel)의 요청을 막아서, 이 컴퓨터에서 받아 커밋한다.
// 저장하지 않은 새 포스터는 방문자 브라우저가 서울시 서버에서 바로 받는다.
// 실행: node --env-file=.env scripts/save-posters.mjs
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import pg from "pg";
import sharp from "sharp";

const PREFIX = "https://culture.seoul.go.kr/cmmn/file/getImage.do?atchFileId=";
const dir = new URL("../public/images/posters/", import.meta.url);
mkdirSync(dir, { recursive: true });

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const { rows } = await client.query(`select "imageUrl" from "Event" where "imageUrl" like $1 and "deletedAt" is null`, [`${PREFIX}%`]);
await client.end();

for (const { imageUrl } of rows) {
  const id = imageUrl.slice(PREFIX.length);
  const file = new URL(`${id}.jpg`, dir);
  if (!/^\w+$/.test(id) || existsSync(file)) continue;
  const res = await fetch(imageUrl, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) {
    console.error("받지 못함", id, res.status);
    continue;
  }
  await sharp(Buffer.from(await res.arrayBuffer())).resize({ width: 1080, withoutEnlargement: true }).flatten({ background: "#fff" }).jpeg({ quality: 86, mozjpeg: true }).toFile(file.pathname);
}

const ids = readdirSync(dir).filter((f) => f.endsWith(".jpg")).map((f) => f.slice(0, -4)).sort();
writeFileSync(new URL("../src/lib/saved-posters.json", import.meta.url), `${JSON.stringify(ids, null, 2)}\n`);
console.log("저장된 포스터", ids.length);
