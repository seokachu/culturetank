import { cn } from "cn"

// 팝 뼈대: 검정 테두리 알약 위로 노란 빛이 지나간다 (pop.css .bone). 큰 상자는 rounded-3xl 등으로 덮어쓴다
function Skeleton({ className, delay = 0, ...props }: React.ComponentProps<"div"> & { delay?: 0 | 1 | 2 | 3 }) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden
      className={cn("bone rounded-full", delay && `bone-d${delay}`, className)}
      {...props}
    />
  )
}

export { Skeleton }
