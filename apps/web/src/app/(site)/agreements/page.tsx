import { connection } from "next/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { LegalDialog } from "@/components/legal/legal-dialog";
import { getCurrentUser } from "@/server/session";
import { agreeTerms } from "@/server/services/me";
import { privateMetadata } from "@/lib/seo";

export const metadata: Metadata = privateMetadata("약관 동의");

async function AgreementForm({ searchParams }: { searchParams: PageProps<"/agreements">["searchParams"] }) {
  await connection();
  const sp = await searchParams;
  const next = typeof sp.next === "string" && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/mypage";
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (user.agreedTermsAt) redirect(next);

  return (
    <form
      action={async () => {
        "use server";
        const u = await getCurrentUser();
        if (u) await agreeTerms(u);
        redirect(next);
      }}
      className="mt-8 space-y-4"
    >
      <ul className="divide-y rounded-2xl border">
        {(
          [
            ["terms", "이용약관"],
            ["privacy", "개인정보 처리방침"],
          ] as const
        ).map(([doc, label]) => (
          <li key={doc} className="flex items-center justify-between py-2 pr-1 pl-4">
            <span>
              <span className="font-bold text-brand">[필수]</span> {label}
            </span>
            <LegalDialog doc={doc} className="h-11 px-3 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
              보기
            </LegalDialog>
          </li>
        ))}
      </ul>
      <button type="submit" className="btn h-14 w-full text-base">
        모두 동의하고 시작하기
      </button>
    </form>
  );
}

// FN-070 처리 흐름 2: 처음 로그인하면 약관 동의를 한 번 받는다 (API-052)
export default function AgreementsPage({ searchParams }: PageProps<"/agreements">) {
  return (
    <div className="-mt-24 border-b bg-pop-mint px-[18px] pt-36 pb-20 md:pt-44 md:pb-28">
      <div className="box mx-auto max-w-[500px] px-6 py-10 md:px-10">
      <h1 className="text-5xl">환영해요!</h1>
      <p className="mt-3 text-lg font-semibold">서비스를 쓰려면 아래 약관에 동의해 주세요.</p>
      <Suspense
        fallback={
          <div className="mt-8 space-y-4" aria-hidden>
            <Skeleton className="h-[123px] rounded-2xl" />
            <Skeleton delay={2} className="h-14 bg-pop-yellow" />
          </div>
        }
      >
        <AgreementForm searchParams={searchParams} />
      </Suspense>
      </div>
    </div>
  );
}
