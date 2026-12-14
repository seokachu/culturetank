import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { TabBar } from "@/components/layout/tab-bar";
import { V1Switch } from "@/components/layout/v1-switch";
import { FlashToast } from "@/components/common/flash-toast";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-sm focus:bg-background focus:p-3"
      >
        본문 바로가기
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <V1Switch />
      <TabBar />
      <FlashToast />
    </>
  );
}
