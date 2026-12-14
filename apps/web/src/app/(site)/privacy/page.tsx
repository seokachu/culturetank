import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/common/page-header";

export const metadata: Metadata = { title: "개인정보 처리방침" };

const sections = [
  { h: "1. 수집하는 항목", p: ["소셜 로그인 시: 이름(닉네임), 이메일, 소셜 계정 식별자", "문의 작성 시: 문의 내용, 첨부파일", "앱 사용 시: 푸시 알림 기기 토큰"] },
  { h: "2. 이용 목적", p: ["회원 식별과 로그인 유지", "문의 답변과 답변 알림", "관심 행사 시작 알림"] },
  { h: "3. 보관 기간", p: ["회원 탈퇴 시 바로 삭제합니다. 문의 기록은 답변 완료 후 1년 동안 보관한 뒤 삭제합니다."] },
  { h: "4. 제3자 제공과 처리 위탁", p: ["제3자에게 제공하지 않습니다.", "호스팅(Vercel), 데이터베이스(Neon), 파일 저장(Cloudflare R2), 푸시 발송(Expo)에 처리를 맡깁니다."] },
  { h: "5. 이용자의 권리", p: ["마이페이지에서 언제든 회원 탈퇴로 정보를 삭제할 수 있습니다."] },
  { h: "6. 문의", p: ["개인 포트폴리오 프로젝트로, 문의는 사이트의 문의하기를 이용해 주세요."] },
];

// SCR-090 (App Store 심사 필수)
export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="개인정보 처리방침" description="시행일 2026년 12월 15일 (초안)" />
      <PageBody narrow>
        <div className="space-y-10">
          {sections.map((s) => (
            <section key={s.h}>
              <h2 className="font-sans text-xl font-bold">{s.h}</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 leading-relaxed text-muted-foreground">
                {s.p.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </PageBody>
    </>
  );
}
