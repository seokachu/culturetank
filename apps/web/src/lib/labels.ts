// DB enum ↔ 화면 문구
import type { EventStatus } from "@/lib/dates";

export const eventStatusLabel: Record<EventStatus, string> = { ongoing: "진행 중", upcoming: "예정", ended: "종료" };

export const faqCategoryLabel = { USAGE: "이용", RENTAL: "대관", FACILITY: "시설", ETC: "기타" } as const;
export type FaqCategoryKey = keyof typeof faqCategoryLabel;
export const faqCategoryKeys = Object.keys(faqCategoryLabel) as FaqCategoryKey[];

export const inquiryCategoryLabel = { RENTAL: "대관", FILMING: "촬영", FACILITY: "시설 이용", EVENT: "행사", ETC: "기타" } as const;
export type InquiryCategoryKey = keyof typeof inquiryCategoryLabel;
export const inquiryCategoryKeys = Object.keys(inquiryCategoryLabel) as InquiryCategoryKey[];

// 분류 색. 자주하는 질문과 문의하기에서 같은 분류는 같은 색을 쓴다. (글자도 함께 있어 색만으로 구분하지 않는다)
export const faqCategoryColor: Record<FaqCategoryKey, string> = {
  USAGE: "bg-pop-yellow",
  RENTAL: "bg-pop-orange",
  FACILITY: "bg-pop-mint",
  ETC: "bg-pop-pink",
};
// 촬영은 자주하는 질문에서 대관에 들어 있어 대관과 같은 색
export const inquiryCategoryColor: Record<InquiryCategoryKey, string> = {
  RENTAL: "bg-pop-orange",
  FILMING: "bg-pop-orange",
  FACILITY: "bg-pop-mint",
  EVENT: "bg-pop-yellow",
  ETC: "bg-pop-pink",
};

export const inquiryStatusLabel = { RECEIVED: "접수", ANSWERED: "답변 완료" } as const;
export type InquiryStatusKey = keyof typeof inquiryStatusLabel;

export const providerLabel: Record<string, string> = { kakao: "카카오", google: "Google", apple: "Apple", "dev-login": "테스트 계정", "demo-admin": "관리자 체험", "apple-app": "Apple" };
