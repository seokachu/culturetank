// DB enum ↔ 화면 문구
import type { EventStatus } from "@/lib/dates";

export const eventStatusLabel: Record<EventStatus, string> = { ongoing: "진행 중", upcoming: "예정", ended: "종료" };

export const faqCategoryLabel = { USAGE: "이용", RENTAL: "대관", FACILITY: "시설", ETC: "기타" } as const;
export type FaqCategoryKey = keyof typeof faqCategoryLabel;
export const faqCategoryKeys = Object.keys(faqCategoryLabel) as FaqCategoryKey[];

export const inquiryCategoryLabel = { RENTAL: "대관", FILMING: "촬영", FACILITY: "시설 이용", EVENT: "행사", ETC: "기타" } as const;
export type InquiryCategoryKey = keyof typeof inquiryCategoryLabel;
export const inquiryCategoryKeys = Object.keys(inquiryCategoryLabel) as InquiryCategoryKey[];

export const inquiryStatusLabel = { RECEIVED: "접수", ANSWERED: "답변 완료" } as const;
export type InquiryStatusKey = keyof typeof inquiryStatusLabel;

export const providerLabel: Record<string, string> = { kakao: "카카오", google: "Google", apple: "Apple", "dev-login": "테스트 계정" };
