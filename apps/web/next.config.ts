import type { NextConfig } from "next";

// v1 옛 주소 → v2 주소 (docs/03-ia.md 3장 "v1 대응 페이지")
const legacyPages: Record<string, string> = {
  "index.html": "/",
  "about.html": "/about",
  "info.html": "/park-info",
  "directions.html": "/directions",
  "park_guide.html": "/guide",
  "event_guide.html": "/event",
  "board.html": "/notice",
  "qna.html": "/faq",
  "ask.html": "/inquiry/new",
  "leaflet.html": "/leaflet",
  "park_terrace.html": "/gallery",
};

const nextConfig: NextConfig = {
  cacheComponents: true,
  // 왼쪽 아래는 "v1 보기" 버튼 자리 (FN-003)
  devIndicators: { position: "bottom-right" },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // 2021년 버전(v1)은 볼 수 있게 두되, 검색 결과에서 v2 와 겹치지 않게 한다
  async headers() {
    return [{ source: "/v1/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }];
  },
  // 기능명세서(public/docs)를 /docs 로 연다
  async rewrites() {
    return [
      { source: "/docs", destination: "/docs/index.html" },
      { source: "/docs/", destination: "/docs/index.html" },
    ];
  },
  async redirects() {
    return Object.entries(legacyPages).map(([file, destination]) => ({
      source: `/${file}`,
      destination,
      permanent: true, // 308
    }));
  },
};

export default nextConfig;
