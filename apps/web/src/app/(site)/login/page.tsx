import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "로그인" };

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

const providers = [
  { id: "kakao", label: "카카오로 계속하기", icon: KakaoIcon, className: "bg-[#FEE500] text-black/85 hover:bg-[#F5DC00]" },
  { id: "google", label: "Google로 계속하기", icon: GoogleIcon, className: "border bg-white text-[#1f1f1f] hover:bg-neutral-50" },
  { id: "apple", label: "Apple로 계속하기", icon: AppleIcon, className: "bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-black" },
];

// SCR-060 로그인 (FN-070). 버튼은 Auth.js 연결 후 signIn(provider)로 바뀐다.
export default function LoginPage() {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center px-4 py-16 md:py-24">
      <p className="font-heading text-4xl text-brand">문화비축기지</p>
      <h1 className="mt-6 text-center font-sans text-xl font-semibold">
        로그인하고 관심 행사 알림과
        <br />
        문의 답변을 받아 보세요
      </h1>
      <ul className="mt-10 w-full space-y-3">
        {providers.map(({ id, label, icon: Icon, className }) => (
          <li key={id}>
            <button type="button" className={`flex h-14 w-full items-center justify-center gap-3 rounded-full text-base font-medium ${className}`}>
              <Icon />
              {label}
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-center text-sm leading-relaxed text-muted-foreground">
        처음 로그인하면 회원으로 가입되며,{" "}
        <Link href="/terms" className="underline underline-offset-4">
          이용약관
        </Link>
        과{" "}
        <Link href="/privacy" className="underline underline-offset-4">
          개인정보 처리방침
        </Link>
        에 동의하게 됩니다.
      </p>
    </div>
  );
}
