// 서울시 공개 데이터에 없는 실제 행사 (기사·예매 페이지에서 확인, 2026-12-18). 소개 글은 직접 썼다.
// 여러 번 실행해도 같은 행사(제목 + 시작일)는 한 번만 들어간다.
import type { PrismaClient } from "../src/generated/prisma/client";

type RealEvent = { title: string; start: string; end: string; time?: string; place: string; target?: string; fee?: string; sourceUrl: string; photo: number; content: string };

export const realEvents: RealEvent[] = [
  {
    title: "Hey : Day 2027 COUNTDOWN PARTY",
    start: "2026-12-31",
    end: "2027-01-01",
    time: "20:30 ~ 다음 날 02:00",
    place: "T2 실내공연장",
    target: "만 15세 이상",
    fee: "얼리버드 39,000원부터 (스탠딩)",
    sourceUrl: "https://www.luck-d.com/ticket/5063",
    photo: 4,
    content: "힙합 공연을 보며 새해를 함께 맞는 카운트다운 파티입니다.\n\n루피, NO:EL, ZENE THE ZILLA, Nosun이 출연합니다. 예매는 인터파크 티켓과 멜론티켓에서 할 수 있습니다.",
  },
  {
    title: "오월오일 단독 콘서트: Bonfire",
    start: "2026-12-04",
    end: "2026-12-06",
    time: "금 19:30, 토 17:00, 일 16:00",
    place: "문화비축기지",
    target: "만 7세 이상",
    fee: "99,000원 (스탠딩)",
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

export async function addRealEvents(db: PrismaClient) {
  let added = 0;
  for (const { start, end, photo, ...e } of realEvents) {
    const startDate = new Date(`${start}T00:00:00Z`);
    // 관리자가 지운 행사도 다시 넣지 않는다 (deletedAt 포함해서 찾음)
    if (await db.event.findFirst({ where: { title: e.title, startDate }, select: { id: true } })) continue;
    await db.event.create({ data: { ...e, startDate, endDate: new Date(`${end}T00:00:00Z`), imageUrl: `/images/terrace_${photo}_big.jpg` } });
    added++;
  }
  return added;
}
