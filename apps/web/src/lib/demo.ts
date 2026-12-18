// 포트폴리오 방문자용 "관리자 체험" (FN-099). 체험 계정은 관리자 화면을 볼 수만 있고 저장은 막는다.
import type { InquiryCategoryKey, InquiryStatusKey } from "@/lib/labels";

/** 체험 계정 이메일. 실제로 메일이 가지 않는 주소 */
export const DEMO_EMAIL = "demo@culturetank.local";
export const DEMO_MESSAGE = "체험 모드라 실제로는 저장되지 않아요";

export function isDemoEmail(email: string | null | undefined) {
  return email === DEMO_EMAIL;
}

type DemoInquiry = {
  id: number;
  category: InquiryCategoryKey;
  title: string;
  content: string;
  status: InquiryStatusKey;
  date: string;
  author: string;
  files: { id: string; fileName: string }[];
  answer: { content: string; date: string; updated: boolean } | null;
};

/** 체험 계정에 보여 주는 지어낸 문의. 실제 문의는 누구나 들어오는 체험 화면에 내보내지 않는다 */
const demoInquiries: DemoInquiry[] = [
  {
    id: 1,
    category: "RENTAL",
    title: "T1 파빌리온 대관이 가능한가요?",
    content: "작은 전시를 준비하고 있습니다.\n주말 이틀 동안 T1을 빌릴 수 있는지, 신청은 언제까지 해야 하는지 궁금합니다.",
    status: "RECEIVED",
    date: "2026-12-14",
    author: "예시 회원 1",
    files: [{ id: "demo", fileName: "전시계획.pdf" }],
    answer: null,
  },
  {
    id: 2,
    category: "FILMING",
    title: "졸업 작품 촬영 문의",
    content: "학교 졸업 작품으로 짧은 영상을 찍으려고 합니다.\n야외에서 삼각대를 써도 되는지 알려 주세요.",
    status: "RECEIVED",
    date: "2026-12-16",
    author: "예시 회원 2",
    files: [],
    answer: null,
  },
  {
    id: 3,
    category: "FACILITY",
    title: "유모차로 둘러볼 수 있나요?",
    content: "아이와 함께 방문할 예정입니다.\n유모차로 다니기 편한 길이 있는지 궁금합니다.",
    status: "ANSWERED",
    date: "2026-12-10",
    author: "예시 회원 3",
    files: [],
    answer: { content: "안녕하세요, 문화비축기지입니다.\n체험용 예시 답변입니다. 문의해 주셔서 감사합니다.", date: "2026-12-11", updated: false },
  },
];

export function demoListInquiries({ status, category }: { status?: InquiryStatusKey; category?: InquiryCategoryKey } = {}) {
  const items = demoInquiries.filter((q) => (!status || q.status === status) && (!category || q.category === category));
  return { items, page: 1, pageSize: 20, total: items.length };
}

export function demoGetInquiry(id: number) {
  return demoInquiries.find((q) => q.id === id) ?? null;
}
