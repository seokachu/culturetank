"use client";

import { XIcon } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { LEGAL_EFFECTIVE, PrivacyContent, TermsContent } from "@/components/legal/legal-content";

const docs = {
  terms: { title: "이용약관", Content: TermsContent },
  privacy: { title: "개인정보 처리방침", Content: PrivacyContent },
};

/** 동의·로그인 도중 화면을 떠나지 않고 약관을 읽는 모달 (FN-070) */
export function LegalDialog({ doc, children, className }: { doc: keyof typeof docs; children: React.ReactNode; className?: string }) {
  const { title, Content } = docs[doc];
  return (
    <Dialog>
      <DialogTrigger type="button" aria-label={`${title} 보기`} className={className}>
        {children}
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="flex max-h-[80dvh] flex-col gap-0 overflow-hidden rounded-2xl p-0 text-base sm:max-w-xl">
        <div className="flex items-start justify-between gap-4 border-b p-5 md:px-7">
          <div>
            <DialogTitle className="font-heading text-2xl font-normal">{title}</DialogTitle>
            <DialogDescription className="mt-2">{LEGAL_EFFECTIVE}</DialogDescription>
          </div>
          <DialogClose aria-label="닫기" className="-mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-accent hover:text-accent-foreground">
            <XIcon className="size-5" />
          </DialogClose>
        </div>
        {/* 키보드로도 내려 읽을 수 있게 초점을 받는다 */}
        <div tabIndex={0} role="region" aria-label={`${title} 내용`} className="min-h-0 flex-1 space-y-7 overflow-y-auto overscroll-contain p-5 outline-offset-[-4px] md:px-7 [&_h2]:text-lg">
          <Content />
        </div>
        <div className="border-t p-4 md:px-7">
          <DialogClose className="btn h-12 w-full text-base">확인</DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
