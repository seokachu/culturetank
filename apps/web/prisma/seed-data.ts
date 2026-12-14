// 시드 데이터 원본 (퍼블리싱 단계의 샘플 데이터). prisma/seed.ts 가 DB에 넣는다.

/** 샘플 기준 날짜. 실제로는 서버에서 오늘 날짜(KST)로 계산한다 (FN-040). */
export const SAMPLE_TODAY = "2026-12-15";

export type EventStatus = "ongoing" | "upcoming" | "ended";

export type ParkEvent = {
  id: number;
  title: string;
  startDate: string;
  endDate: string;
  time: string;
  place: string;
  target: string;
  fee: string;
  contact: string;
  image: string;
  summary: string;
  content: string[];
  favoriteCount: number;
};

export const statusLabel: Record<EventStatus, string> = {
  ongoing: "진행 중",
  upcoming: "예정",
  ended: "종료",
};

export function getEventStatus(e: Pick<ParkEvent, "startDate" | "endDate">, today = SAMPLE_TODAY): EventStatus {
  if (today < e.startDate) return "upcoming";
  if (today > e.endDate) return "ended";
  return "ongoing";
}

export function formatPeriod(start: string, end: string) {
  const s = start.slice(5).replace("-", ".");
  const e = end.slice(5).replace("-", ".");
  return start === end ? s : `${s} ~ ${e}`;
}

export const events: ParkEvent[] = [
  {
    id: 1,
    title: "겨울 야외 영화제",
    startDate: "2026-12-12",
    endDate: "2026-12-27",
    time: "매주 금·토 18:00~20:30",
    place: "T0 문화마당",
    target: "전체 관람가",
    fee: "무료",
    contact: "문화기획팀 02-376-8410",
    image: "/images/terrace_1_big.jpg",
    summary: "담요 한 장 들고 오세요. 탱크 옹벽을 스크린 삼아 겨울 밤 영화를 상영합니다.",
    content: [
      "문화마당 옹벽을 스크린 삼아 매주 금·토요일 저녁 가족 영화를 상영합니다.",
      "현장에서 담요와 핫팩을 나눠 드리며, 준비된 수량이 떨어지면 배부를 마칩니다. 눈·비가 오면 T2 실내공연장으로 장소를 옮깁니다.",
      "상영작은 공지사항에서 주마다 안내합니다.",
    ],
    favoriteCount: 128,
  },
  {
    id: 2,
    title: "T6 업사이클 마켓",
    startDate: "2026-12-20",
    endDate: "2026-12-21",
    time: "11:00~17:00",
    place: "T6 커뮤니티센터",
    target: "누구나",
    fee: "무료 입장",
    contact: "공원운영팀 02-376-8412",
    image: "/images/terrace_2_big.jpg",
    summary: "버려질 물건에 새 쓰임을 찾아 주는 셀러 40팀의 장터.",
    content: [
      "탱크 철판을 다시 써서 지은 T6처럼, 버려질 물건에 새 쓰임을 찾아 주는 장터입니다.",
      "셀러 40팀의 업사이클 제품과 수선 워크숍(선착순)을 함께 운영합니다. 장바구니를 챙겨 오시면 기념품을 드립니다.",
    ],
    favoriteCount: 64,
  },
  {
    id: 3,
    title: "탱크 속 음악회",
    startDate: "2027-01-10",
    endDate: "2027-01-11",
    time: "16:00~17:30",
    place: "T2 공연장",
    target: "8세 이상",
    fee: "10,000원 (사전 예매)",
    contact: "문화기획팀 02-376-8410",
    image: "/images/terrace_3_big.jpg",
    summary: "석유 대신 소리가 채워진 탱크에서 듣는 실내악.",
    content: [
      "경유를 보관하던 T2의 울림을 살린 실내악 공연입니다.",
      "예매는 서울시 공공서비스예약에서 할 수 있고, 남은 좌석은 공연 당일 현장에서 판매합니다.",
    ],
    favoriteCount: 211,
  },
  {
    id: 4,
    title: "매봉산 겨울 숲 해설",
    startDate: "2027-01-17",
    endDate: "2027-02-28",
    time: "매주 토 10:00 (1시간)",
    place: "T6 앞 집결",
    target: "초등학생 이상 가족",
    fee: "무료 (사전 신청)",
    contact: "생태팀 02-376-8415",
    image: "/images/terrace_4_big.jpg",
    summary: "숲 해설가와 매봉산 둘레길을 걸으며 겨울 철새를 찾아봅니다.",
    content: ["숲 해설가와 매봉산 둘레길을 걸으며 겨울 철새와 나무의 겨울눈을 관찰합니다.", "회차당 15명까지 신청할 수 있습니다."],
    favoriteCount: 37,
  },
  {
    id: 5,
    title: "석유에서 문화로 아카이브전",
    startDate: "2026-11-01",
    endDate: "2027-03-31",
    time: "화~일 10:00~18:00",
    place: "T5 이야기관",
    target: "누구나",
    fee: "무료",
    contact: "전시팀 02-376-8418",
    image: "/images/terrace_5_big.jpg",
    summary: "석유비축기지가 문화공원이 되기까지 40년의 기록.",
    content: ["1976년 석유비축기지 건설부터 2017년 개관까지의 기록을 사진과 도면으로 보여줍니다."],
    favoriteCount: 92,
  },
  {
    id: 6,
    title: "가을 문화마당 축제",
    startDate: "2026-10-03",
    endDate: "2026-10-05",
    time: "12:00~20:00",
    place: "T0 문화마당",
    target: "누구나",
    fee: "무료",
    contact: "문화기획팀 02-376-8410",
    image: "/images/terrace_6_big.jpg",
    summary: "공연·장터·체험이 함께 열린 가을 축제.",
    content: ["사흘 동안 공연 12팀, 장터 60팀, 체험 부스 20곳이 함께했습니다."],
    favoriteCount: 154,
  },
];

export const getEvent = (id: number) => events.find((e) => e.id === id);

export function listEvents(status: EventStatus | "all" = "all") {
  const withStatus = events.map((e) => ({ ...e, status: getEventStatus(e) }));
  const filtered = status === "all" ? withStatus : withStatus.filter((e) => e.status === status);
  return filtered.sort((a, b) =>
    a.status === "ended" && b.status === "ended" ? b.endDate.localeCompare(a.endDate) : a.startDate.localeCompare(b.startDate),
  );
}

export type Notice = {
  id: number;
  title: string;
  date: string;
  views: number;
  pinned: boolean;
  content: string[];
  files?: { name: string; size: string }[];
};

export const notices: Notice[] = [
  { id: 12, title: "12월 휴관일 안내", date: "2026-12-14", views: 312, pinned: true, content: ["12월 휴관일을 안내합니다.", "매주 월요일과 12월 31일(목)은 실내 시설을 운영하지 않습니다. 야외 공원은 24시간 개방합니다."] },
  { id: 11, title: "겨울철 운영시간 변경", date: "2026-12-01", views: 845, pinned: true, content: ["12월 1일부터 2월 28일까지 실내 시설 운영시간이 10:00~17:00로 바뀝니다."], files: [{ name: "겨울철_운영시간.pdf", size: "182KB" }] },
  { id: 10, title: "T2 공연장 시설 점검 안내", date: "2026-11-28", views: 201, pinned: false, content: ["12월 2일(화)부터 4일(목)까지 T2 공연장 음향 설비를 점검합니다. 이 기간에는 T2 출입이 제한됩니다."] },
  { id: 9, title: "2027년 장소사용(대관) 정기모집 안내", date: "2026-11-15", views: 1290, pinned: false, content: ["2027년 1월~12월 장소사용 정기모집을 진행합니다.", "접수 기간: 11월 17일 ~ 12월 12일. 자세한 내용은 이용안내 > 장소사용 안내를 확인해 주세요."], files: [{ name: "2027_장소사용_신청서.hwp", size: "56KB" }, { name: "2027_장소사용_안내.pdf", size: "1.2MB" }] },
  { id: 8, title: "시민자원활동가 tankU 7기 모집", date: "2026-11-03", views: 764, pinned: false, content: ["공간 안내, 전시 해설, 행사 지원을 함께할 시민자원활동가를 모집합니다."] },
  { id: 7, title: "주차장 결제 방식 변경 안내", date: "2026-10-20", views: 433, pinned: false, content: ["10월 27일부터 주차장 출구에서 신용카드·교통카드로만 결제할 수 있습니다."] },
  { id: 6, title: "가을 문화마당 축제 교통 통제 안내", date: "2026-09-29", views: 380, pinned: false, content: ["10월 3일~5일 축제 기간에는 정문 앞 진입로를 통제합니다."] },
  { id: 5, title: "오디오 가이드 언어 추가", date: "2026-09-10", views: 158, pinned: false, content: ["오디오 가이드에 베트남어와 태국어를 추가했습니다."] },
];

export function listNotices(keyword?: string) {
  const k = keyword?.trim();
  const list = k ? notices.filter((n) => n.title.includes(k) || n.content.join(" ").includes(k)) : notices;
  return [...list].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.date.localeCompare(a.date));
}

export const getNotice = (id: number) => notices.find((n) => n.id === id);

export const isNew = (date: string, today = SAMPLE_TODAY) =>
  (new Date(today).getTime() - new Date(date).getTime()) / 86_400_000 <= 3;

export const faqCategories = ["이용", "대관", "시설", "기타"] as const;
export type FaqCategory = (typeof faqCategories)[number];

export const faqs: { id: number; category: FaqCategory; question: string; answer: string }[] = [
  { id: 1, category: "이용", question: "공원 운영시간이 어떻게 되나요?", answer: "야외 공원은 24시간 개방합니다. 실내 시설(T1~T6)은 화~일 10:00~18:00(동절기 17:00)에 운영하고 매주 월요일은 쉽니다." },
  { id: 2, category: "이용", question: "반려동물과 함께 들어갈 수 있나요?", answer: "야외 공원은 목줄을 하면 함께 산책할 수 있습니다. 실내 시설에는 안내견만 들어갈 수 있습니다." },
  { id: 3, category: "이용", question: "해설 투어는 어떻게 신청하나요?", answer: "서울시 공공서비스예약 사이트에서 '문화비축기지'를 검색해 원하는 날짜에 신청해 주세요. 화~토 14:00, 16:00에 1시간 동안 진행합니다." },
  { id: 4, category: "대관", question: "시설을 대관하고 싶은데 어떻게 해야 하나요?", answer: "정기모집(11~12월)과 수시모집으로 신청을 받습니다. 이용안내 > 장소사용 안내에서 승인 범위를 확인한 뒤 문의하기로 남겨 주세요." },
  { id: 5, category: "대관", question: "촬영 허가는 얼마나 걸리나요?", answer: "야외 소규모 촬영은 사용일 일주일 전까지 신청하면 됩니다. 공간을 점유하는 촬영은 내부 검토 후 일정을 협의합니다." },
  { id: 6, category: "시설", question: "주차장이 있나요?", answer: "총 42면이 있으며 5분당 150원입니다. 주말에는 혼잡하니 대중교통을 이용해 주세요." },
  { id: 7, category: "시설", question: "유모차나 휠체어를 빌릴 수 있나요?", answer: "안내동에서 유모차, 휠체어, 우산을 무료로 빌릴 수 있습니다." },
  { id: 8, category: "기타", question: "분실물은 어디서 찾나요?", answer: "T6 운영사무실에서 2주 동안 보관합니다. 02-376-8410으로 먼저 확인해 주세요." },
];


export const inquiryCategories = ["대관", "촬영", "시설 이용", "행사", "기타"] as const;
export type InquiryStatus = "received" | "answered";

export const inquiries = [
  { id: 3, category: "대관", title: "T1 파빌리온 평일 대관 가능 여부", content: "3월 중 평일 오후에 T1에서 소규모 워크숍(20명)을 열고 싶습니다. 가능한 날짜와 신청 방법을 알고 싶어요.", date: "2026-12-13", status: "received" as InquiryStatus, author: "박서영", files: [{ name: "워크숍_기획안.pdf", size: "420KB" }] },
  { id: 2, category: "시설 이용", title: "유모차 대여 시간 문의", content: "주말에도 유모차를 빌릴 수 있나요? 몇 시까지 반납해야 하나요?", date: "2026-12-02", status: "answered" as InquiryStatus, author: "박서영", answer: "주말에도 안내동에서 10:00~17:00에 빌릴 수 있고, 17:30까지 반납해 주시면 됩니다.", answerDate: "2026-12-03" },
  { id: 1, category: "행사", title: "영화제 우천 시 진행 여부", content: "비가 오면 영화제가 취소되나요?", date: "2026-11-20", status: "answered" as InquiryStatus, author: "김민지", answer: "눈·비가 오면 T2 실내공연장으로 장소를 옮겨 진행합니다.", answerDate: "2026-11-21" },
];

export const inquiryStatusLabel: Record<InquiryStatus, string> = { received: "접수", answered: "답변 완료" };
