// v1 동결본(레포 루트 v1/)을 public/v1 로 복사한다. 원본은 하나만 두고 커밋하지 않는다. (ADR-0001, ADR-0010)
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const src = fileURLToPath(new URL("../../../v1", import.meta.url));
const dest = fileURLToPath(new URL("../public/v1", import.meta.url));

rmSync(dest, { recursive: true, force: true });
cpSync(src, dest, { recursive: true });

// v1 지도 키는 카카오맵 사용이 꺼진 앱의 것이라, 원본은 두고 복사본에서만 v2 와 같은 키로 바꾼다
const env = fileURLToPath(new URL("../.env", import.meta.url));
if (existsSync(env)) process.loadEnvFile(env);
const key = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY?.trim();
if (key) {
  const page = `${dest}/directions.html`;
  writeFileSync(page, readFileSync(page, "utf8").replace(/(sdk\.js\?appkey=)\w+/, (_, head) => head + encodeURIComponent(key)));
}
console.log("v1 copied →", dest);
