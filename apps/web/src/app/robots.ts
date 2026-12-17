import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // 로그인·검색 화면은 막지 않고 noindex 로 뺀다. 막으면 검색엔진이 noindex 를 읽지 못한다
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/mypage", "/api"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
