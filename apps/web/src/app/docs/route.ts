import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";

// 기능명세서 목록(/docs). 빌드 때 HTML을 읽어 정적 응답으로 굳힌다.
// public/docs/index.html + 리라이트로는 Vercel 미리보기에서 /docs가 404였다.
// 본문(spec.html)과 스타일(docs.css)은 public/docs에 그대로 둔다.
async function loadHtml() {
  "use cache";
  cacheLife("max");
  return readFile(path.join(process.cwd(), "src/app/docs/index.html"), "utf8");
}

export async function GET() {
  return new Response(await loadHtml(), { headers: { "content-type": "text/html; charset=utf-8" } });
}
