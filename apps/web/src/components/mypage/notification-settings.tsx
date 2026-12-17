"use client";

import { useState, useSyncExternalStore } from "react";
import { BellOff } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useIsApp } from "@/hooks/use-is-app";
import { api } from "@/lib/api-client";
import { appPushPermission, postToApp } from "@/lib/app-bridge";
import { Button } from "@/components/ui/button";

const items = [
  { id: "notifyEvent", label: "관심 행사 알림", desc: "관심 행사가 시작하기 전날 알려 드려요." },
  { id: "notifyInquiry", label: "문의 답변 알림", desc: "문의에 답변이 달리면 알려 드려요." },
] as const;

const noop = () => () => {};

type Settings = { notifyEvent: boolean; notifyInquiry: boolean };

// FN-081 (API-062). 앱의 iOS 알림 권한은 웹뷰 브리지로 받아 permission 에 넣는다.
export function NotificationSettings({ initial }: { initial: Settings }) {
  const isApp = useIsApp();
  // FN-080: 거부한 사용자에게 권한 팝업을 다시 띄우지 않고 iOS 설정으로 안내
  const permission = useSyncExternalStore(noop, () => appPushPermission() !== "denied", () => true);
  const [values, setValues] = useState(initial);

  async function change(key: keyof Settings, v: boolean) {
    setValues((s) => ({ ...s, [key]: v }));
    try {
      await api("/api/me/notification-settings", { method: "PATCH", body: { [key]: v } });
      toast(`${items.find((i) => i.id === key)!.label}을 ${v ? "켰어요" : "껐어요"}`);
    } catch {
      setValues((s) => ({ ...s, [key]: !v }));
      toast.error("설정을 저장하지 못했어요");
    }
  }

  return (
    <div className="space-y-4">
      {!isApp && <p className="rounded-2xl border bg-bg-subtle p-4 text-sm leading-relaxed">푸시 알림은 iOS 앱에서 받을 수 있어요. 여기서 바꾼 설정은 앱에도 그대로 적용돼요.</p>}
      {isApp && !permission && (
        <div className="flex items-start gap-3 rounded-2xl border bg-muted p-4">
          <BellOff className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div className="flex-1 space-y-3">
            <p className="text-sm">알림이 꺼져 있어요. 알림을 받으려면 iOS 설정에서 켜 주세요.</p>
            <Button size="sm" variant="outline" className="rounded-full" onClick={() => postToApp("OPEN_SETTINGS")}>
              설정 열기
            </Button>
          </div>
        </div>
      )}
      <ul className="divide-y border-y">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-4 py-5">
            <div className="flex-1">
              <Label htmlFor={item.id} className="text-lg font-bold">
                {item.label}
              </Label>
              <p id={`${item.id}-desc`} className="mt-1 text-sm text-muted-foreground">
                {item.desc}
              </p>
            </div>
            <Switch id={item.id} aria-describedby={`${item.id}-desc`} disabled={!permission} checked={values[item.id]} onCheckedChange={(v) => change(item.id, v)} />
          </li>
        ))}
      </ul>
    </div>
  );
}
