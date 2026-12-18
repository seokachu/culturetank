import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// 실제 화면 모양을 따라 그린 팝 스켈레톤. 나올 내용과 높이를 비슷하게 맞춰 화면이 덜 밀리게 한다

const titleWidths = ["w-[62%]", "w-[72%]", "w-[54%]", "w-[66%]", "w-[58%]"];

/** 공지 목록: 개수·검색창 줄 + 제목·날짜 줄 */
export function NoticeListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status">
      <span className="sr-only">공지사항을 불러오는 중</span>
      <div className="mb-6 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-7 w-24" />
        <Skeleton delay={1} className="h-12 w-full sm:w-[22rem]" />
      </div>
      <ul className="border-t">
        {Array.from({ length: rows }, (_, i) => (
          <li key={i} className="flex items-center justify-between gap-6 border-b px-2 py-6">
            <span className="flex min-w-0 flex-1 items-center gap-2">
              {i === 0 && <Skeleton className="h-6 w-12 shrink-0 bg-pop-yellow" />}
              <Skeleton delay={((i % 3) + 1) as 1 | 2 | 3} className={cn("h-5", titleWidths[i % titleWidths.length])} />
            </span>
            <Skeleton delay={2} className="h-4 w-20 shrink-0" />
          </li>
        ))}
      </ul>
    </div>
  );
}

const cardColors = ["bg-pop-orange", "bg-pop-blue", "bg-pop-mint"];

/** 행사 카드: 실제 카드처럼 색 면 + 포스터 자리 줄무늬 */
export function EventCardSkeleton({ index = 0 }: { index?: number }) {
  return (
    <div className={cn("ev", cardColors[index % cardColors.length])} aria-hidden>
      <div className="ev-pic bone-stripe">
        <div className="poster aspect-[5/7] h-full bg-white" />
      </div>
      <div className="ev-text space-y-3">
        <Skeleton className="bone-on-color h-6 w-14" />
        <Skeleton delay={1} className="bone-on-color h-9 w-[80%]" />
        <Skeleton delay={2} className="bone-on-color h-5 w-[95%]" />
        <Skeleton delay={3} className="bone-on-color h-4 w-1/2" />
      </div>
    </div>
  );
}

export function EventListSkeleton() {
  return (
    <div role="status" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <span className="sr-only">행사를 불러오는 중</span>
      {[0, 1, 2].map((i) => (
        <div key={i} className={cn(i === 1 && "max-sm:hidden", i === 2 && "max-lg:hidden")}>
          <EventCardSkeleton index={i} />
        </div>
      ))}
    </div>
  );
}

/** 상자 안 내용(마이페이지·문의·관리자 등): 제목 + 줄 몇 개를 테두리 상자에 */
export function BoxSkeleton({ lines = 4, className }: { lines?: number; className?: string }) {
  return (
    <div role="status" className={cn("box space-y-4 p-6 md:p-8", className)}>
      <span className="sr-only">불러오는 중</span>
      <Skeleton className="h-8 w-40" />
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} delay={((i % 3) + 1) as 1 | 2 | 3} className={cn("h-5", ["w-full", "w-[85%]", "w-[92%]", "w-[60%]"][i % 4])} />
      ))}
      <Skeleton delay={2} className="mt-2 h-12 w-36 bg-pop-yellow" />
    </div>
  );
}
