"use client";

import { useState } from "react";
import { BellOff } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useIsApp } from "@/hooks/use-is-app";

const items = [
  { id: "favorite", label: "관심 행사 알림", desc: "관심 행사가 시작하기 전날 알려 드려요." },
  { id: "answer", label: "문의 답변 알림", desc: "문의에 답변이 달리면 알려 드려요." },
] as const;

export function NotificationSettings() {
  const isApp = useIsApp();
  // 앱에서 iOS 알림 권한이 꺼져 있으면 false (웹뷰 브리지로 받을 예정)
  const [permission] = useState(true);
  const [values, setValues] = useState({ favorite: true, answer: true });

  return (
    <div className="space-y-4">
      {!isApp && (
        <p className="rounded-2xl bg-bg-subtle p-4 text-sm leading-relaxed">푸시 알림은 iOS 앱에서 받을 수 있어요. 여기서 바꾼 설정은 앱에도 그대로 적용돼요.</p>
      )}
      {isApp && !permission && (
        <div className="flex items-start gap-3 rounded-2xl bg-muted p-4">
          <BellOff className="mt-0.5 size-5 shrink-0" aria-hidden />
          <p className="text-sm">iOS 설정에서 알림을 켜 주세요.</p>
        </div>
      )}
      <ul className="divide-y border-y">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-4 py-5">
            <div className="flex-1">
              <Label htmlFor={item.id} className="text-base">
                {item.label}
              </Label>
              <p id={`${item.id}-desc`} className="mt-1 text-sm text-muted-foreground">
                {item.desc}
              </p>
            </div>
            <Switch
              id={item.id}
              aria-describedby={`${item.id}-desc`}
              disabled={!permission}
              checked={values[item.id]}
              onCheckedChange={(v) => {
                setValues((s) => ({ ...s, [item.id]: v }));
                toast(`${item.label}을 ${v ? "켰어요" : "껐어요"}`);
              }}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
