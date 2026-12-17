// 실제 공원 데이터. 서울의 공원 누리집(parks.seoul.go.kr) 공지, 공연예술통합전산망, 기사·예매 페이지에서 2026-12-18에 확인했다.
// 원문을 옮기지 않고 사실만 새로 썼다. 여러 번 실행해도 같은 내용은 한 번만 들어간다.
import type { FaqCategory, PrismaClient } from "../src/generated/prisma/client";

type RealEvent = { title: string; start: string; end: string; time?: string; place: string; target?: string; fee?: string; kopisId?: string; sourceUrl: string; photo: number; content: string };

export const realEvents: RealEvent[] = [
  {
    title: "2026 세계 명상의 날",
    start: "2026-12-19",
    end: "2026-12-19",
    time: "14:00~17:00",
    place: "T2 공연장",
    sourceUrl: "https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3895",
    photo: 3,
    content: "핸드팬과 싱잉볼 소리를 들으며 함께 호흡하고 쉬어 가는 명상 행사입니다.\n\n주한인도대사관, 주한인도문화원, 비베카요가가 함께 엽니다. 자세한 참가 안내는 신청한 분에게 따로 전해 드립니다.",
  },
  {
    title: "포르쉐 바이브 서울",
    start: "2026-10-03",
    end: "2026-10-04",
    place: "문화마당",
    target: "전체 관람가",
    fee: "1일권 25,000원",
    kopisId: "PF298746",
    sourceUrl: "https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3841",
    photo: 4,
    content: "10월 첫 주말 이틀 동안 문화비축기지에서 열린 행사입니다.",
  },
  {
    title: "매들리 메들리 2026",
    start: "2026-09-05",
    end: "2026-09-06",
    place: "문화마당",
    time: "토~일 11:00",
    target: "전체 관람가",
    fee: "1일권 119,000원부터",
    kopisId: "PF299785",
    sourceUrl: "https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3823",
    photo: 1,
    content: "9월 첫 주말 이틀 동안 이어진 음악 페스티벌입니다.",
  },
  {
    title: "코스페 T21",
    start: "2026-07-18",
    end: "2026-07-19",
    place: "문화비축기지",
    sourceUrl: "https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3709",
    photo: 2,
    content: "7월 주말 이틀 동안 문화비축기지에서 열린 행사입니다.",
  },
  {
    title: "랩비트 2026",
    start: "2026-06-20",
    end: "2026-06-21",
    place: "문화마당",
    time: "토~일 11:00",
    target: "전체 관람가",
    fee: "99,000원부터",
    kopisId: "PF290772",
    sourceUrl: "https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3709",
    photo: 4,
    content: "초여름 주말 이틀 동안 열린 힙합 페스티벌입니다.",
  },
  {
    title: "SRFF 2026",
    start: "2026-06-13",
    end: "2026-06-13",
    place: "문화마당",
    time: "10:00부터",
    target: "만 18세 이상",
    fee: "49,000원",
    kopisId: "PF291102",
    sourceUrl: "https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3709",
    photo: 6,
    content: "6월 토요일 하루 동안 문화비축기지에서 열린 행사입니다.",
  },
  {
    title: "무한도전 런",
    start: "2026-06-07",
    end: "2026-06-07",
    place: "문화비축기지",
    sourceUrl: "https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3709",
    photo: 1,
    content: "문화비축기지에서 열린 달리기 행사입니다.",
  },
  {
    title: "뷰티풀 민트 라이프 2026",
    start: "2026-05-30",
    end: "2026-05-31",
    place: "문화마당",
    time: "토~일 12:00",
    target: "전체 관람가",
    fee: "1일권 130,000원",
    kopisId: "PF285568",
    sourceUrl: "https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3709",
    photo: 5,
    content: "늦봄 주말 이틀 동안 열린 음악 페스티벌입니다.",
  },
  {
    title: "원더러스트 코리아",
    start: "2026-05-16",
    end: "2026-05-17",
    place: "문화비축기지",
    sourceUrl: "https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3709",
    photo: 3,
    content: "요가와 명상, 달리기, 음악을 함께 즐기는 축제입니다.",
  },
  {
    title: "헤리티지 페스티벌 '풍류미소'",
    start: "2026-05-09",
    end: "2026-05-10",
    place: "문화비축기지",
    sourceUrl: "https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3709",
    photo: 6,
    content: "5월 주말 이틀 동안 문화비축기지에서 열린 헤리티지 페스티벌입니다.",
  },
  {
    title: "하트 시그널 러닝 페스타",
    start: "2026-05-03",
    end: "2026-05-03",
    place: "문화비축기지",
    sourceUrl: "https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3709",
    photo: 2,
    content: "문화비축기지에서 열린 달리기 축제입니다.",
  },
  {
    title: "서울 히어로 락 페스티벌",
    start: "2026-04-25",
    end: "2026-04-26",
    place: "문화마당",
    time: "토~일 10:00",
    target: "전체 관람가",
    fee: "1일권 88,000원, 2일권 129,000원",
    kopisId: "PF285771",
    sourceUrl: "https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3709",
    photo: 4,
    content: "4월 주말 이틀 동안 열린 록 음악 페스티벌입니다.",
  },
  {
    title: "2026 선 넘는 페스티벌",
    start: "2026-04-18",
    end: "2026-04-18",
    time: "13:00~17:30",
    place: "문화비축기지",
    target: "누구나",
    fee: "무료",
    sourceUrl: "https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3681",
    photo: 1,
    content: "장애가 있든 없든 누구나 함께 어울려 즐기는 문화 축제입니다.",
  },
  {
    title: "Hey : Day 2027 COUNTDOWN PARTY",
    start: "2026-12-31",
    end: "2027-01-01",
    time: "20:30 ~ 다음 날 02:00",
    place: "T2 실내공연장",
    target: "만 15세 이상",
    fee: "얼리버드 39,000원부터 (스탠딩)",
    kopisId: "PF307620",
    sourceUrl: "https://www.luck-d.com/ticket/5063",
    photo: 4,
    content: "힙합 공연을 보며 새해를 함께 맞는 카운트다운 파티입니다.\n\n루피, NO:EL, ZENE THE ZILLA, Nosun이 출연합니다. 예매는 인터파크 티켓과 멜론티켓에서 할 수 있습니다.",
  },
  {
    title: "오월오일 단독 콘서트: Bonfire",
    start: "2026-12-04",
    end: "2026-12-06",
    time: "금 19:30, 토 17:00, 일 16:00",
    place: "T2 실내공연장",
    target: "만 7세 이상",
    fee: "99,000원 (스탠딩)",
    kopisId: "PF304905",
    sourceUrl: "https://oazis.app/en/event/bonfire-2026-12-04",
    photo: 2,
    content: "오월오일이 사흘 동안 연 겨울 단독 콘서트입니다.",
  },
  {
    title: "2026 서울 댕냥데이즈",
    start: "2026-10-31",
    end: "2026-10-31",
    time: "11:00부터",
    place: "문화마당, T2",
    target: "누구나",
    sourceUrl: "https://www.nsenior.co.kr/news/article.html?no=138933",
    photo: 6,
    content: "반려동물과 함께 즐기는 서울시 반려문화 축제입니다.\n\n공연과 전시, 체험 부스, 유기동물 입양 행사, 펫로스 이야기 마당, 야외 영화 상영이 열렸습니다.",
  },
  {
    title: "넷플릭스 코리아 10주년 넷플잔치",
    start: "2026-10-24",
    end: "2026-10-25",
    place: "문화비축기지",
    fee: "무료 (사전 예약)",
    sourceUrl: "https://www.sentv.co.kr/article/view/sentv202610260058",
    photo: 1,
    content: "넷플릭스의 한국 서비스 10주년을 기념한 팬 축제입니다.\n\n시리즈와 예능 출연진의 무대, 새 작품 소개, 축하 공연이 이틀 동안 이어졌습니다.",
  },
  {
    title: "옥토버페스트 서울 2026",
    start: "2026-09-12",
    end: "2026-09-21",
    time: "12:00~22:00",
    place: "문화마당",
    fee: "야외 비어가든 무료, 빅텐트 유료",
    target: "전체 관람가",
    kopisId: "PF296441",
    sourceUrl: "https://view.asiae.co.kr/article/2026091114332149379",
    photo: 5,
    content: "독일 뮌헨의 맥주 축제를 서울에서 즐기는 행사입니다.\n\n문화마당에 큰 텐트와 야외 비어가든을 차리고 독일 맥주와 음식, 밴드 공연을 선보였습니다.",
  },
  {
    title: "찬란한 에르미타주 디지털 특별전",
    start: "2026-04-30",
    end: "2026-07-30",
    place: "T4, T5",
    target: "전체 관람가",
    fee: "성인 22,000원",
    sourceUrl: "https://parks.seoul.go.kr/story/news/detailView.do?key=2604070028&bIdx=3698",
    photo: 3,
    content: "에르미타주 미술관의 작품을 탱크 안에서 디지털 영상으로 만나는 전시입니다.",
  },
];

export const realNotices: { date: string; title: string; pinned?: boolean; content: string }[] = [
  { date: "2026-12-15", title: "카페탱크식스 겨울 임시휴업 안내", pinned: true, content: "T6에 있는 카페탱크식스가 겨울 동안 쉽니다.\n\n쉬는 기간: 2026년 12월 1일(화) ~ 2027년 2월 28일(일)\n일정은 바뀔 수 있습니다.\n\n출처: https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3894" },
  { date: "2026-08-18", title: "해설 투어 안내 (화·목·금·토)", pinned: true, content: "해설사와 함께 석유비축기지가 문화비축기지로 바뀐 이야기를 듣는 무료 투어입니다.\n\n시간: 매주 화·목·금·토 10:00, 15:00 (약 60분)\n출발: 안내동 앞\n인원: 회차마다 20명까지, 5명보다 적으면 취소\n코스: 안내동, T5, T4, T3, T2, T1, T6 순서\n\n아주 덥거나 추운 때에는 시간이 바뀔 수 있습니다. 예약 방법은 원래 안내에서 확인해 주세요. 문의: 02-376-8420\n\n출처: https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3811" },
  { date: "2026-09-28", title: "포르쉐 바이브 서울 행사에 따른 이용 안내 (9.26~10.6)", content: "10월 3일(토)~4일(일) 행사로 공원 이용이 일부 제한됩니다.\n\n주차장: 10월 1일~4일 전면 통제, 9월 26일~30일과 10월 5일~6일 부분 통제. 장애인 주차는 계속 가능\n산책로: 10월 2일~4일 09:00~21:00 일부 구간 통제\n따릉이 대여소: 10월 3일~4일 임시 폐쇄\n버스: 10월 3일~4일 20:30~21:30 정류장 무정차 통과\n\n난지천공원이나 월드컵경기장 주차장을 이용해 주세요.\n\n출처: https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3841" },
  { date: "2026-09-10", title: "주차장 미운영 안내 (9.11~9.22)", content: "'옥토버페스트 서울 2026' 준비와 운영으로 주차장을 쓸 수 없습니다.\n\n기간: 2026년 9월 11일(금) ~ 22일(화)\n장애인 주차는 가능합니다.\n\n월드컵경기장, 평화의공원, 난지천공원 주차장을 이용해 주세요.\n\n출처: https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3833" },
  { date: "2026-08-28", title: "매들리 메들리 2026 행사에 따른 이용 안내 (9.2~9.7)", content: "9월 5일(토)~6일(일) 행사로 공원 이용이 일부 제한됩니다.\n\n주차장: 9월 4일~7일 전면 통제, 9월 2일~3일 부분 통제\n산책로: 9월 4일~6일 09:00~21:00 일부 구간 통제\n따릉이 대여소: 9월 5일~6일 임시 폐쇄\n버스: 9월 5일~6일 20:00~22:00 정류장 무정차 통과\n\n출처: https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3823" },
  { date: "2026-06-16", title: "랩비트 2026 행사에 따른 이용 안내 (6.17~6.22)", content: "주차장: 6월 17일(수)~22일(월) 운영하지 않음\n산책로: 6월 20일~21일 09:00~21:00 우회로 이용\n\n난지천공원이나 월드컵경기장 주차장을 이용해 주세요.\n\n출처: https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3753" },
  { date: "2026-06-04", title: "무한도전 런 행사에 따른 주차장 미운영 (6.7)", content: "6월 7일(일) 하루 동안 주차장을 운영하지 않습니다. 주차장 자리에 임시 화장실과 푸드코트를 설치합니다.\n\n출처: https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3746" },
  { date: "2026-05-26", title: "뷰티풀 민트 라이프 행사에 따른 이용 안내 (5.30~5.31)", content: "주차장: 5월 30일(토)~31일(일) 운영하지 않음\n산책로: 09:00~21:00 우회로 이용\n\n난지천공원이나 월드컵경기장 주차장을 이용해 주세요.\n\n출처: https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3733" },
  { date: "2026-04-21", title: "2026년 상반기 행사 일정 안내", content: "4월 18일 선 넘는 페스티벌\n4월 25일~26일 서울 히어로 락 페스티벌\n4월 30일~7월 30일 찬란한 에르미타주 특별전\n5월 3일 하트 시그널 러닝 페스타\n5월 9일~10일 헤리티지 페스티벌 풍류미소\n5월 16일~17일 원더러스트 코리아\n5월 30일~31일 뷰티풀 민트 라이프\n6월 7일 무한도전 런\n6월 13일 SRFF 2026\n6월 20일~21일 랩비트 2026\n7월 18일~19일 코스페 T21\n\n출처: https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3709" },
  { date: "2025-12-04", title: "2026년 문화마당 장소사용(대관) 모집", content: "2026년에 문화마당에서 공연, 축제, 전시 등을 열 분을 모집합니다.\n\n행사 시간: 09:00~21:00 사이\n소음 기준: 65dB 이하, 18:00 이후 60dB 이하\n심의: 1월, 4월, 7월, 10월 셋째 주 목요일\n접수: 행사일 3주 전까지 낸 신청을 그 분기에 심의\n\n신청서 양식과 접수 방법은 원래 안내에서 확인해 주세요. 문의: 02-2133-0412\n\n출처: https://culture.seoul.go.kr/culture/bbs/B0000000/view.do?nttId=15476&menuNo=200050" },
  { date: "2025-02-28", title: "주차장 확대공사 안내 (2025.3.4~6.30)", content: "주차장을 넓히는 공사로 2025년 3월 4일부터 6월 30일까지 주차장을 쓸 수 없습니다.\n\n출처: https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3471" },
];

// 공원 누리집의 "이럴땐 어떻게?"와 시설 안내에서 확인한 내용
export const realFaqs: { category: FaqCategory; question: string; answer: string }[] = [
  { category: "USAGE", question: "공원 이용시간과 요금이 어떻게 되나요?", answer: "야외 공원은 연중무휴 24시간 무료로 열려 있습니다. T1~T6 탱크 안은 2025년 4월부터 민간 운영 시설로 바뀌어 늘 볼 수는 없고, 전시나 공연이 있을 때 들어갈 수 있습니다. 문의: 02-508-2205" },
  { category: "USAGE", question: "반려동물과 함께 들어갈 수 있나요?", answer: "네, 함께 올 수 있습니다. 목줄을 하고 배변을 치워 주세요. 실내에서는 안고 이동해야 하고, 행사 참여나 관람은 함께할 수 없습니다." },
  { category: "USAGE", question: "해설 투어는 어떻게 신청하나요?", answer: "매주 화·목·금·토 10:00, 15:00에 약 60분 동안 무료로 진행합니다. 예약이 필요하며 자세한 방법은 공지사항의 해설 투어 안내를 확인해 주세요. 문의: 02-376-8420" },
  { category: "RENTAL", question: "시설을 대관하고 싶은데 어떻게 해야 하나요?", answer: "장소마다 문의처가 다릅니다. 문화마당과 산책로는 서울시 02-2133-0425, T1~T6 탱크는 운영사 더문엔터테인먼트 02-508-2205로 문의해 주세요." },
  { category: "RENTAL", question: "공원에서 촬영할 수 있나요?", answer: "설치물 없는 작은 야외 촬영은 사용일 일주일 전까지 서울시 공공서비스예약에서 신청합니다. 상업 촬영은 1시간에 13,000원이고 심사를 거칩니다. 탱크 안에서 하는 촬영은 02-508-2205로 문의해 주세요." },
  { category: "FACILITY", question: "주차장이 있나요?", answer: "모두 107면이 있고 승용차는 5분에 150원입니다. 요금은 09:00~22:00에만 받습니다. 큰 행사가 있으면 주차장을 닫기도 하니 공지사항을 먼저 확인하고, 되도록 대중교통을 이용해 주세요." },
  { category: "FACILITY", question: "유아차나 휠체어를 빌릴 수 있나요?", answer: "안내동에서 09:00~18:00에 신분증을 맡기면 무료로 빌릴 수 있습니다. 유아차 2대, 휠체어 1대가 있습니다." },
  { category: "FACILITY", question: "수유실과 화장실은 어디에 있나요?", answer: "수유실은 안내동에 있습니다. 화장실은 7곳이며 안내동, 데크동, 설비동 화장실은 24시간 쓸 수 있습니다." },
  { category: "ETC", question: "분실물은 어디서 찾나요?", answer: "안내동에서 맡아 둡니다. 큰 행사 때 잃어버린 물건은 주최 측 안내소에서 따로 받습니다. 문의: 02-376-8420" },
];

// 개발 초기에 넣었던 예시. 실제 데이터를 넣을 때 치운다
const oldSamples = {
  events: ["겨울 야외 영화제", "T6 업사이클 마켓", "탱크 속 음악회", "매봉산 겨울 숲 해설", "석유에서 문화로 아카이브전", "가을 문화마당 축제"],
  notices: [
    "12월 휴관일 안내",
    "겨울철 운영시간 변경",
    "T2 공연장 시설 점검 안내",
    "2027년 장소사용(대관) 정기모집 안내",
    "시민자원활동가 tankU 7기 모집",
    "주차장 결제 방식 변경 안내",
    "가을 문화마당 축제 교통 통제 안내",
    "오디오 가이드 언어 추가",
  ],
  faqs: [
    "공원 운영시간이 어떻게 되나요?",
    "반려동물과 함께 들어갈 수 있나요?",
    "해설 투어는 어떻게 신청하나요?",
    "시설을 대관하고 싶은데 어떻게 해야 하나요?",
    "촬영 허가는 얼마나 걸리나요?",
    "주차장이 있나요?",
    "유모차나 휠체어를 빌릴 수 있나요?",
    "분실물은 어디서 찾나요?",
  ],
};

/** 예시를 치우고 실제 데이터를 넣는다. 행사·공지는 삭제 표시만 해서 되돌릴 수 있다 */
export async function applyRealData(db: PrismaClient) {
  const admin = await db.user.findFirstOrThrow({ where: { role: "ADMIN" }, orderBy: { createdAt: "asc" } });
  const now = new Date();
  const added = { events: 0, notices: 0, faqs: 0 };

  await db.event.updateMany({ where: { title: { in: oldSamples.events }, sourceId: null, deletedAt: null }, data: { deletedAt: now } });
  for (const { start, end, photo, kopisId, ...e } of realEvents) {
    const startDate = new Date(`${start}T00:00:00Z`);
    // 공연예술통합전산망과 겹치는 행사는 번호로 이어 두 번 들어가지 않게 하고, 직접 쓴 소개를 지킨다 (FN-097)
    const link = kopisId ? { sourceId: kopisId, isEdited: true } : {};
    if (kopisId && (await db.event.findUnique({ where: { sourceId: kopisId }, select: { id: true } }))) continue;
    // 관리자가 지운 행사도 다시 넣지 않는다 (deletedAt 포함해서 찾음)
    const old = await db.event.findFirst({ where: { title: e.title, startDate } });
    if (old) {
      if (kopisId && !old.sourceId) {
        const { time, place, target, fee } = e;
        await db.event.update({ where: { id: old.id }, data: old.isEdited ? link : { ...link, time, place, target, fee } });
      }
      continue;
    }
    await db.event.create({ data: { ...e, ...link, startDate, endDate: new Date(`${end}T00:00:00Z`), imageUrl: `/images/terrace_${photo}_big.jpg` } });
    added.events++;
  }

  await db.notice.updateMany({ where: { title: { in: oldSamples.notices }, deletedAt: null }, data: { deletedAt: now, isPinned: false } });
  // 오래된 글부터 넣어 번호가 날짜 순서와 맞게 한다
  for (const n of [...realNotices].sort((a, b) => a.date.localeCompare(b.date))) {
    if (await db.notice.findFirst({ where: { title: n.title }, select: { id: true } })) continue;
    await db.notice.create({ data: { title: n.title, content: n.content, isPinned: n.pinned ?? false, authorId: admin.id, createdAt: new Date(`${n.date}T10:00:00+09:00`) } });
    added.notices++;
  }

  // 같은 질문의 실제 답으로 바꾼 뒤에는 다시 건드리지 않는다
  const known = new Set((await db.faq.findMany({ where: { answer: { in: realFaqs.map((f) => f.answer) } } })).map((f) => f.question));
  if (known.size === 0) {
    await db.faq.deleteMany({ where: { question: { in: oldSamples.faqs } } });
    await db.faq.createMany({ data: realFaqs.map((f, i) => ({ ...f, sortOrder: i + 1 })) });
    added.faqs = realFaqs.length;
  }
  return added;
}
