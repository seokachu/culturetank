import type { Metadata } from "next";
import { NotificationSettings } from "@/components/mypage/notification-settings";

export const metadata: Metadata = { title: "알림 설정" };

// SCR-074 알림 설정 (FN-081)
export default function NotificationPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl">알림 설정</h1>
      <NotificationSettings />
    </>
  );
}
