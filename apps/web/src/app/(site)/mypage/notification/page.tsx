import type { Metadata } from "next";
import { NotificationSettings } from "@/components/mypage/notification-settings";
import { pageUser } from "@/server/page-auth";
import { privateMetadata } from "@/lib/seo";

export const metadata: Metadata = privateMetadata("알림 설정");

// SCR-074 알림 설정 (FN-081)
export default async function NotificationPage() {
  const user = await pageUser("/mypage/notification");
  return (
    <>
      <h1 className="mb-6 text-4xl md:text-5xl">알림 설정</h1>
      <NotificationSettings initial={{ notifyEvent: user.notifyEvent, notifyInquiry: user.notifyInquiry }} />
    </>
  );
}
