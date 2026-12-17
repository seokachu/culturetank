import { SITE_URL } from "@/lib/site";
import type { Metadata, Viewport } from "next";
import { Black_Han_Sans, Jua } from "next/font/google";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const pretendard = localFont({
  src: "../fonts/PretendardVariable.woff2",
  variable: "--font-pretendard",
  weight: "45 920",
  display: "swap",
});

const jua = Jua({
  variable: "--font-jua",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

// 메인 화면 팝 테마 전용 (ADR-0013). 다른 화면에서 미리 받지 않도록 preload를 끈다
const blackHan = Black_Han_Sans({
  variable: "--font-black-han",
  weight: "400",
  preload: false,
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "문화비축기지", template: "%s | 문화비축기지" },
  description: "석유 대신 문화를 채운 공원, 문화비축기지의 행사·공지·오시는길 안내",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#181415" },
  ],
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" suppressHydrationWarning className={`${pretendard.variable} ${jua.variable} ${blackHan.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <ThemeProvider>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
