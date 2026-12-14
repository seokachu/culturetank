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
  async redirects() {
    return Object.entries(legacyPages).map(([file, destination]) => ({
      source: `/${file}`,
      destination,
      permanent: true, // 308
    }));
  },
};

export default nextConfig;
