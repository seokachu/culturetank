import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { WebOnly } from "@/components/common/web-only";
import { AppleAppLogin } from "@/components/auth/apple-app-login";
import { devLoginEnabled, enabledProviders, signIn } from "@/auth";
import { LegalDialog } from "@/components/legal/legal-dialog";
import { getCurrentUser } from "@/server/session";
import { privateMetadata } from "@/lib/seo";

export const metadata: Metadata = privateMetadata("로그인");

function KakaoIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path fill="currentColor" d="M12 3C6.48 3 2 6.48 2 10.8c0 2.78 1.86 5.22 4.66 6.6l-.95 3.48c-.08.3.26.54.52.37l4.13-2.73c.54.06 1.09.1 1.64.1 5.52 0 10-3.49 10-7.8S17.52 3 12 3Z" />
    </svg>
  );
}
function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.96 10.96 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z" />
    </svg>
  );
}
function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path fill="currentColor" d="M16.37 12.6c-.02-2.3 1.88-3.41 1.97-3.46-1.07-1.57-2.74-1.78-3.34-1.8-1.42-.15-2.77.84-3.5.84-.72 0-1.83-.82-3.01-.8-1.55.03-2.98.9-3.78 2.29-1.61 2.8-.41 6.94 1.16 9.21.77 1.11 1.68 2.36 2.88 2.31 1.16-.05 1.6-.75 3-.75s1.79.75 3.01.72c1.25-.02 2.04-1.13 2.8-2.25.88-1.29 1.24-2.54 1.26-2.6-.03-.01-2.42-.93-2.45-3.71ZM14.1 5.86c.64-.77 1.07-1.85.95-2.92-.92.04-2.03.61-2.69 1.38-.59.68-1.11 1.77-.97 2.82 1.03.08 2.07-.52 2.71-1.28Z" />
    </svg>
  );
}

const providerStyles = {
  kakao: { label: "카카오로 계속하기", icon: KakaoIcon, className: "bg-[#FEE500] text-black/85 hover:bg-[#F5DC00]" },
  google: { label: "Google로 계속하기", icon: GoogleIcon, className: "bg-white text-[#1f1f1f] hover:bg-neutral-50" },
  apple: { label: "Apple로 계속하기", icon: AppleIcon, className: "bg-black text-white hover:bg-neutral-800" },
} as const;

/** next 는 우리 사이트 안의 주소만 허용 (FN-070 처리 흐름 3) */
function safeNext(v: unknown) {
  return typeof v === "string" && v.startsWith("/") && !v.startsWith("//") ? v : null;
}

/** 가려던 곳이 없을 때: 관리자는 관리자 화면, 회원은 마이페이지. 앱에서는 관리자 화면을 쓰지 않는다 (FN-090) */
async function homeFor(role: string) {
  const isApp = (await headers()).get("user-agent")?.includes("CultureTankApp");
  return role === "ADMIN" && !isApp ? "/admin" : "/mypage";
}

async function LoginButtons({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  await connection(); // 서버 액션 인자 암호화(무작위 값)는 요청 시점에만
  const sp = await searchParams;
  const next = safeNext(sp.next);
  // 이미 로그인한 사용자는 원래 가려던 곳이나 권한에 맞는 첫 화면으로 (IA 5장)
  const user = await getCurrentUser();
  if (user) redirect(next ?? (await homeFor(user.role)));
  // 로그인 전에는 권한을 모르므로, 로그인 뒤 이 화면으로 돌아와 위에서 나눈다
  const redirectTo = next ?? "/login";

  const social = (["kakao", "google", "apple"] as const).filter((p) => enabledProviders.includes(p));
  return (
    <>
      <ul className="mt-8 w-full space-y-3 empty:hidden">
        {social.map((id) => {
          const { label, icon: Icon, className } = providerStyles[id];
          return (
            <li key={id}>
              <form
                action={async () => {
                  "use server";
                  await signIn(id, { redirectTo });
                }}
              >
                <button type="submit" className={`flex h-14 w-full items-center justify-center gap-3 rounded-full border border-[#111] text-base font-bold ${className}`}>
                  <Icon />
                  {label}
                </button>
              </form>
            </li>
          );
        })}
        {!social.includes("apple") && (
          <AppleAppLogin
            login={async (identityToken: string, name: string) => {
              "use server";
              await signIn("apple-app", { identityToken, name, redirectTo });
            }}
          >
            <AppleIcon />
            Apple로 계속하기
          </AppleAppLogin>
        )}
      </ul>
      {/* FN-099 포트폴리오 방문자용. 앱에서는 숨긴다 */}
      <WebOnly>
        <div className="mt-6 w-full border-t border-dashed pt-6 text-center">
          <p className="mb-3 text-sm font-semibold text-muted-foreground">포트폴리오를 보러 오셨나요?</p>
          <form
            action={async () => {
              "use server";
              await signIn("demo-admin", { redirectTo: "/admin" });
            }}
          >
            <button type="submit" className="flex h-14 w-full items-center justify-center gap-2 rounded-full border border-[#111] bg-pop-yellow text-base font-bold text-[#111] shadow-[4px_4px_0_#111] transition-transform hover:-translate-y-0.5">
              관리자 화면 체험하기
            </button>
          </form>
          <p className="mt-2 text-sm text-muted-foreground">둘러볼 수만 있고, 저장은 되지 않아요.</p>
        </div>
      </WebOnly>
      {social.length === 0 && (
        <p className="mt-6 w-full rounded-2xl bg-muted p-4 text-center text-sm text-muted-foreground">소셜 로그인 키가 아직 설정되지 않았어요. (.env 의 AUTH_KAKAO_ID 등)</p>
      )}
      {devLoginEnabled && (
        <div className="mt-6 w-full rounded-2xl border border-dashed p-4">
          <p className="mb-3 text-center text-sm text-muted-foreground">로컬 개발용 테스트 로그인</p>
          <div className="grid grid-cols-2 gap-2">
            {(["USER", "ADMIN"] as const).map((role) => (
              <form
                key={role}
                action={async () => {
                  "use server";
                  await signIn("dev-login", { role, redirectTo });
                }}
              >
                <button type="submit" className="h-11 w-full rounded-full border text-sm font-bold hover:bg-accent hover:text-accent-foreground">
                  {role === "ADMIN" ? "관리자로" : "회원으로"} 로그인
                </button>
              </form>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

// 버튼 수와 높이를 실제와 같게 해서, 버튼이 나올 때 화면이 밀리지 않는다
function LoginSkeleton() {
  return (
    <div className="mt-8 w-full space-y-3" aria-hidden>
      {enabledProviders
        .filter((p) => ["kakao", "google", "apple"].includes(p))
        .map((p, i) => (
          <Skeleton key={p} delay={(i % 3) as 0 | 1 | 2} className="h-14" />
        ))}
    </div>
  );
}

// SCR-060 로그인 (FN-070)
export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="-mt-24 border-b bg-pop-pink px-[18px] pt-36 pb-20 md:pt-44 md:pb-28">
      <div className="box mx-auto flex max-w-[460px] flex-col items-center px-6 py-10 md:px-10">
      <h1 className="text-center text-5xl">어서 와요!</h1>
      <p className="mt-4 text-center text-lg font-semibold">
        로그인하고 관심 행사 알림과
        <br />
        문의 답변을 받아 보세요
      </p>
      <Suspense fallback={<LoginSkeleton />}>
        <LoginButtons searchParams={searchParams} />
      </Suspense>
      <p className="mt-8 text-center text-sm leading-relaxed text-muted-foreground">
        처음 로그인하면 회원으로 가입되며,{" "}
        <LegalDialog doc="terms" className="underline underline-offset-4">
          이용약관
        </LegalDialog>
        과{" "}
        <LegalDialog doc="privacy" className="underline underline-offset-4">
          개인정보 처리방침
        </LegalDialog>
        에 동의하게 됩니다.
      </p>
      </div>
    </div>
  );
}
