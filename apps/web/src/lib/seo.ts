import type { Metadata } from "next";
import { PARK } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

// 실제 공원의 공식 사이트로 오해하지 않도록 검색 결과와 공유 화면에도 비공식임을 밝힌다
export const SITE_NAME = "문화비축기지";
export const SITE_TITLE = "문화비축기지 | 석유 대신 문화를 채운 공원";
export const SITE_DESCRIPTION =
  "서울 마포구 문화비축기지의 행사, 해설 투어, 탱크 안내, 오시는길을 한곳에서 볼 수 있어요. 개인 포트폴리오로 만든 비공식 리디자인 사이트입니다.";
const OG_SITE_NAME = "문화비축기지 (비공식 리디자인)";
export const OG_IMAGE = { url: "/og.jpg", width: 1200, height: 630, alt: "문화비축기지 로고와 밤에 불을 밝힌 탱크" };

/** 줄바꿈을 없애고 검색 결과 길이에 맞게 자른다 */
export function summarize(text: string, max = 120) {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length > max ? `${line.slice(0, max - 1).trimEnd()}…` : line;
}

type PageSeo = { title?: string; description: string; path: string; image?: string | null; article?: { publishedTime: string } };

/** 공개 화면의 메타데이터. openGraph 는 화면마다 통째로 바뀌므로 매번 모두 채운다. */
export function pageMetadata({ title, description, path, image, article }: PageSeo): Metadata {
  const shareTitle = title ? `${title} | ${SITE_NAME}` : SITE_TITLE;
  const images = image ? [{ url: image, alt: title ?? SITE_NAME }] : [OG_IMAGE];
  return {
    title: title ?? { absolute: SITE_TITLE },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: shareTitle,
      description,
      url: path,
      siteName: OG_SITE_NAME,
      locale: "ko_KR",
      images,
      ...(article ? { type: "article" as const, publishedTime: article.publishedTime } : { type: "website" as const }),
    },
    twitter: { card: "summary_large_image", title: shareTitle, description, images },
  };
}

/** 로그인·마이페이지처럼 검색에 나올 필요가 없는 화면 */
export const privateMetadata = (title: string): Metadata => ({ title, robots: { index: false, follow: false } });

const abs = (path: string) => new URL(path, SITE_URL).toString();

// ---- 구조화 데이터 (schema.org) ----

const place = {
  "@type": "Park",
  name: PARK.name,
  telephone: PARK.phone,
  address: { "@type": "PostalAddress", addressCountry: "KR", addressRegion: "서울특별시", addressLocality: "마포구", streetAddress: "증산로 87" },
  geo: { "@type": "GeoCoordinates", latitude: PARK.lat, longitude: PARK.lng },
};

export const siteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  alternateName: OG_SITE_NAME,
  description: SITE_DESCRIPTION,
  url: abs("/"),
  inLanguage: "ko",
  about: { ...place, isAccessibleForFree: true, image: abs("/images/terrace_2_big.jpg") },
};

export const placeJsonLd = { "@context": "https://schema.org", ...place, isAccessibleForFree: true, image: abs("/images/terrace_2_big.jpg") };

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((i, n) => ({ "@type": "ListItem", position: n + 1, name: i.name, item: abs(i.path) })),
  };
}

type SeoEvent = { id: number; title: string; summary: string; startDate: string; endDate: string; place: string | null; fee: string | null; image: string | null };

export function eventJsonLd(e: SeoEvent) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.title,
    description: summarize(e.summary, 300),
    startDate: e.startDate,
    endDate: e.endDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { ...place, "@type": "Place", name: e.place ? `${PARK.name} ${e.place.replace(PARK.name, "").trim()}`.trim() : PARK.name },
    image: [abs(e.image ?? OG_IMAGE.url)],
    url: abs(`/event/${e.id}`),
    ...(e.fee?.startsWith("무료") && { isAccessibleForFree: true }),
  };
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
}
