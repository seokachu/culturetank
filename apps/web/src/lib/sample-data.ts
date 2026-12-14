// 백엔드(API-0xx) 연결 전까지 쓰는 화면 확인용 데이터
export type EventStatus = "ongoing" | "upcoming" | "ended";

export const sampleEvents = [
  { id: 1, title: "겨울 야외 영화제", period: "12.20 ~ 12.27", place: "문화마당", status: "ongoing", image: "/images/terrace_1_big.jpg" },
  { id: 2, title: "T6 업사이클 마켓", period: "12.28", place: "T6 커뮤니티센터", status: "upcoming", image: "/images/terrace_2_big.jpg" },
  { id: 3, title: "탱크 속 음악회", period: "01.10 ~ 01.11", place: "T2 공연장", status: "upcoming", image: "/images/terrace_3_big.jpg" },
] satisfies { id: number; title: string; period: string; place: string; status: EventStatus; image: string }[];

export const sampleNotices = [
  { id: 1, title: "12월 휴관일 안내", date: "12.14", pinned: true },
  { id: 2, title: "겨울철 운영시간 변경", date: "12.01", pinned: true },
  { id: 3, title: "T2 공연장 시설 점검 안내", date: "11.28", pinned: false },
];

export const statusLabel: Record<EventStatus, string> = {
  ongoing: "진행 중",
  upcoming: "예정",
  ended: "종료",
};
