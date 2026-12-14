// 대메뉴·서브메뉴 (docs/03-ia.md 2장 사이트맵)
export const siteNav = [
  {
    label: "공원소개",
    items: [
      { href: "/about", label: "문화비축기지란" },
      { href: "/park-info", label: "공원안내" },
      { href: "/directions", label: "오시는길" },
    ],
  },
  {
    label: "공원소식",
    items: [
      { href: "/event", label: "행사소식" },
      { href: "/guide", label: "이용안내" },
    ],
  },
  {
    label: "알림마당",
    items: [
      { href: "/notice", label: "공지사항" },
      { href: "/faq", label: "자주하는 질문" },
      { href: "/inquiry/new", label: "문의하기" },
    ],
  },
  {
    label: "자료실",
    items: [
      { href: "/leaflet", label: "리플렛" },
      { href: "/gallery", label: "공원전경" },
    ],
  },
] as const;

// v2 주소 → v1 대응 페이지 (FN-003)
export const v1PageFor: Record<string, string> = {
  "/": "index.html",
  "/about": "about.html",
  "/park-info": "info.html",
  "/directions": "directions.html",
  "/guide": "park_guide.html",
  "/event": "event_guide.html",
  "/notice": "board.html",
  "/faq": "qna.html",
  "/inquiry/new": "ask.html",
  "/leaflet": "leaflet.html",
  "/gallery": "park_terrace.html",
};
