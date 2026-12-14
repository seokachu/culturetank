import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "문화비축기지",
    short_name: "문화비축기지",
    description: "석유 대신 문화를 채운 공원, 문화비축기지의 행사·공지·오시는길 안내",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    lang: "ko",
    icons: [
      { src: "/android-icon-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "/apple-icon-180x180.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
