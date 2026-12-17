import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/common/page-header";

export const metadata: Metadata = { title: "이용약관" };

const articles = [
  { h: "제1조 (목적)", p: "이 약관은 문화비축기지 리디자인 사이트(이하 '서비스')의 이용 조건을 정합니다. 이 서비스는 개인 포트폴리오로 만든 비공식 사이트입니다." },
  { h: "제2조 (회원 가입)", p: "카카오·Google·Apple 계정으로 처음 로그인하면 회원으로 가입됩니다." },
  { h: "제3조 (회원 탈퇴)", p: "회원은 마이페이지에서 언제든 탈퇴할 수 있으며, 탈퇴하면 관심 행사·알림 설정·문의 내역이 삭제됩니다." },
  { h: "제4조 (게시물)", p: "다른 사람의 권리를 침해하거나 법령에 어긋나는 문의는 알리지 않고 삭제할 수 있습니다." },
  { h: "제5조 (책임의 한계)", p: "서비스의 행사·운영 정보는 공개된 자료를 정리한 것으로 실제 공원 운영과 다를 수 있습니다. 방문 전에 공식 안내를 확인해 주세요." },
];

// SCR-091
export default function TermsPage() {
  return (
    <>
      <PageHeader title="이용약관" description="시행일 2026년 12월 15일 (초안)" />
      <PageBody narrow>
        <div className="box space-y-8 p-6 md:p-10">
          {articles.map((a) => (
            <section key={a.h}>
              <h2 className="text-2xl">{a.h}</h2>
              <p className="mt-2 leading-relaxed">{a.p}</p>
            </section>
          ))}
        </div>
      </PageBody>
    </>
  );
}
