// 입력 규칙 (docs/05-feature-spec.md). 화면과 서버가 같은 스키마를 쓴다.
import { z } from "zod";
import { faqCategoryKeys, inquiryCategoryKeys } from "@/lib/labels";

const trimmed = (min: number, max: number, label: string) =>
  z
    .string({ error: `${label}을(를) 입력해 주세요` })
    .trim()
    .min(min, `${label}은(는) ${min}자 이상 입력해 주세요`)
    .max(max, `${label}은(는) ${max}자까지 입력할 수 있어요`);

const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "날짜 형식이 올바르지 않아요");

export const keywordSchema = z.string().trim().min(2, "2자 이상 입력해 주세요").max(50);

export const inquiryInput = z.object({
  category: z.enum(inquiryCategoryKeys, { error: "분류를 골라 주세요" }),
  title: trimmed(2, 50, "제목"),
  content: trimmed(10, 2000, "내용"),
  attachmentIds: z.array(z.string()).max(3, "파일은 3개까지 올릴 수 있어요").default([]),
});
export const inquiryCreateInput = inquiryInput.extend({
  agreePrivacy: z.literal(true, { error: "개인정보 수집·이용에 동의해 주세요" }),
});
export type InquiryInput = z.infer<typeof inquiryInput>;

export const answerInput = z.object({ content: trimmed(10, 2000, "답변") });

export const noticeInput = z.object({
  title: trimmed(2, 100, "제목"),
  content: trimmed(1, 20000, "본문"),
  isPinned: z.boolean().default(false),
  attachmentIds: z.array(z.string()).max(5).default([]),
});

const optionalText = z.string().trim().max(100).optional().transform((v) => v || null);

export const eventInput = z
  .object({
    title: trimmed(2, 100, "제목"),
    startDate: dateString,
    endDate: dateString,
    time: optionalText,
    place: trimmed(1, 50, "장소"),
    target: optionalText,
    fee: optionalText,
    contact: optionalText,
    imageUrl: z.string().max(500).optional().transform((v) => v || null),
    content: trimmed(1, 20000, "본문"),
  })
  .refine((v) => v.endDate >= v.startDate, { path: ["endDate"], message: "종료일은 시작일과 같거나 뒤여야 해요" });

export const faqInput = z.object({
  category: z.enum(faqCategoryKeys),
  question: trimmed(2, 200, "질문"),
  answer: trimmed(2, 2000, "답변"),
});

// FN-074. 자모만 떨어져 들어오는 입력(macOS)도 완성형으로 합친다
export const NICKNAME_MAX = 12;
export const nicknameInput = z.object({
  name: z
    .string({ error: "닉네임을 입력해 주세요" })
    .transform((v) => v.normalize("NFC").trim().replace(/\s+/g, " "))
    .pipe(
      z
        .string()
        .min(2, "닉네임은 2자 이상 입력해 주세요")
        .max(NICKNAME_MAX, `닉네임은 ${NICKNAME_MAX}자까지 쓸 수 있어요`)
        .regex(/^[가-힣a-zA-Z0-9 ]+$/, "한글, 영문, 숫자만 쓸 수 있어요"),
    ),
});

export const notificationSettingsInput = z
  .object({ notifyEvent: z.boolean(), notifyInquiry: z.boolean() })
  .partial();

export const deviceInput = z.object({
  token: z.string().regex(/^Expo(nent)?PushToken\[.+\]$/, "Expo 푸시 토큰 형식이 아니에요"),
  platform: z.enum(["ios", "android"]).default("ios"),
});

export const uploadPurposes = {
  INQUIRY: { mime: ["image/jpeg", "image/png", "application/pdf"], maxSize: 10 * 1024 * 1024, admin: false },
  NOTICE: {
    mime: [
      "image/jpeg",
      "image/png",
      "application/pdf",
      "application/x-hwp",
      "application/haansofthwp",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    maxSize: 10 * 1024 * 1024,
    admin: true,
  },
  EVENT_IMAGE: { mime: ["image/jpeg", "image/png", "image/webp"], maxSize: 5 * 1024 * 1024, admin: true },
} as const;
export type UploadPurpose = keyof typeof uploadPurposes;

export const uploadInput = z.object({
  fileName: z.string().trim().min(1).max(200),
  mimeType: z.string(),
  size: z.number().int().positive(),
  purpose: z.enum(["INQUIRY", "NOTICE", "EVENT_IMAGE"]),
});
