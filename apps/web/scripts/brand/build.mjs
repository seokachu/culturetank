// 2021년(v1) 아이콘과 로고를 벡터로 다시 그린 것을 쓴다. 파비콘(src/app/icon.svg)에서 ico·앱 아이콘을, og.html 에서 공유 이미지를 만든다.
// 그림을 바꿨을 때만 실행: PLAYWRIGHT=<playwright-core 경로> node scripts/brand/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import sharp from "sharp";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright-core");
const here = import.meta.dirname;
const root = path.join(here, "../..");
const svg = readFileSync(path.join(root, "src/app/icon.svg"));
const icon = (size) => sharp(svg, { density: (72 * size) / 310 }).resize(size, size).png().toBuffer();

// 바탕까지 자주색으로 채운 앱 아이콘. scale 은 동그라미가 차지하는 비율 (maskable 은 가장자리가 잘려서 더 작게)
async function tile(size, scale, file) {
  const s = Math.round(size * scale);
  await sharp({ create: { width: size, height: size, channels: 3, background: "#ac0b3d" } })
    .composite([{ input: await icon(s), gravity: "center" }])
    .png()
    .toFile(path.join(root, file));
}

// PNG 를 그대로 담은 ICO
async function ico(sizes, file) {
  const pngs = await Promise.all(sizes.map(icon));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  sizes.forEach((s, i) => {
    const p = 6 + 16 * i;
    head.writeUInt8(s, p);
    head.writeUInt8(s, p + 1);
    head.writeUInt16LE(1, p + 4);
    head.writeUInt16LE(32, p + 6);
    head.writeUInt32LE(pngs[i].length, p + 8);
    head.writeUInt32LE(offset, p + 12);
    offset += pngs[i].length;
  });
  writeFileSync(path.join(root, file), Buffer.concat([head, ...pngs]));
}

await ico([16, 32, 48], "src/app/favicon.ico");
await tile(180, 0.94, "src/app/apple-icon.png");
writeFileSync(path.join(root, "public/icon-192.png"), await icon(192));
writeFileSync(path.join(root, "public/icon-512.png"), await icon(512));
await tile(512, 0.8, "public/icon-maskable-512.png");

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(`file://${path.join(here, "og.html")}`, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await sharp(await page.screenshot()).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(root, "public/og.jpg"));
await browser.close();
