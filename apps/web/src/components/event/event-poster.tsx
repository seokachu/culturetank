import { PosterImage } from "@/components/event/poster-image";
import { posterColors, posterScene, posterTitleSize, type PosterScene } from "@/lib/poster";
import { formatPeriod } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { EventDTO } from "@/server/services/events";

type PosterEvent = Pick<EventDTO, "id" | "title" | "startDate" | "endDate" | "place" | "image">;
type Colors = ReturnType<typeof posterColors>;

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

// 공간마다 다른 그림. 모두 300 × 250 안에 그리고, 바닥이 아래쪽 끝에 닿는다
const scenes: Record<PosterScene, (c: Colors, seed: number) => React.ReactNode> = {
  // 문화마당: 해, 모래언덕, 에코 쉘터
  T0: ([, a, b, d], seed) => {
    const left = seed % 2 === 0;
    return (
      <g transform={left ? undefined : "translate(300 0) scale(-1 1)"}>
        <circle cx="222" cy="70" r={44 + (seed % 3) * 8} fill={a} />
        <path d="M120 250C150 168 190 140 226 140s70 34 94 110Z" fill={b} />
        {range(5).map((i) => (
          <path key={i} d={`M${14 + i * 15} 250V${170 + i * 6}a${62 - i * 9} ${74 - i * 8} 0 0 1 ${124 - i * 18} 0V250`} fill={i === 0 ? d : "none"} />
        ))}
      </g>
    );
  },
  // 파빌리온: 위를 올려다본 유리 지붕
  T1: ([, a, b, d]) => (
    <>
      <circle cx="150" cy="170" r="138" fill={a} />
      <circle cx="150" cy="170" r="104" fill={d} />
      {range(12).map((i) => {
        const t = (i * Math.PI) / 6;
        return <path key={i} d={`M150 170L${(150 + 138 * Math.cos(t)).toFixed(1)} ${(170 + 138 * Math.sin(t)).toFixed(1)}`} />;
      })}
      <circle cx="150" cy="170" r="56" fill={b} />
      <circle cx="150" cy="170" r="18" fill="#111" />
    </>
  ),
  // 공연장: 콘크리트 옹벽과 네모난 객석
  T2: ([, a, b, d], seed) => (
    <>
      <path d="M34 150 58 46H242L266 150Z" fill={a} />
      {range(4).map((i) => (
        <path key={i} d={`M${88 + i * 38} 150l${(i - 1.5) * -3}-104h10l${(i - 1.5) * 3 + 3} 104Z`} fill={d} />
      ))}
      <path d="M0 150H300V250H0Z" fill={b} />
      {range(3).map((row) =>
        range(5).map((i) => {
          const s = 20 + row * 7;
          const gap = 50 + row * 12;
          const x = 150 + (i - 2) * gap - s / 2 + (row % 2 ? gap / 4 : -gap / 4);
          const y = 158 + row * 29;
          const on = (i + row * 2 + seed) % 4 === 0;
          return (
            <g key={`${row}${i}`}>
              <path d={`M${x} ${y + 5}h${s}v${s * 0.62}h-${s}Z`} fill={on ? a : d} />
              <path d={`M${x} ${y + 5}l5-5h${s}l-5 5Z`} fill={on ? a : d} />
            </g>
          );
        }),
      )}
    </>
  ),
  // 탱크원형: 녹슨 탱크 한 통
  T3: ([, a, b, d]) => (
    <>
      <path d="M40 96V250H260V96Z" fill={a} />
      <ellipse cx="150" cy="96" rx="110" ry="36" fill={b} />
      <path d="M40 150c40 30 180 30 220 0M40 200c40 30 180 30 220 0" fill="none" />
      <path d="M92 250 176 120M108 250 192 120" fill="none" />
      {range(6).map((i) => (
        <path key={i} d={`M${100 + i * 14} ${237 - i * 21}h16`} stroke={d === "#fff" ? "#111" : undefined} />
      ))}
    </>
  ),
  // 복합문화공간: 어둠 속으로 떨어지는 빛
  T4: ([, a, b, d]) => (
    <>
      <path d="M20 250V120C20 60 80 30 150 30s130 30 130 90V250Z" fill="#111" />
      <path d="M128 44h44l70 206H58Z" fill={a} stroke="none" />
      <path d="M140 44h20l34 206h-88Z" fill={d} stroke="none" />
      <ellipse cx="150" cy="226" rx="92" ry="18" fill={b} />
    </>
  ),
  // 이야기관: 겹겹이 쌓인 시간
  T5: ([, a, b, d], seed) => (
    <>
      {range(6).map((i) => (
        <circle key={i} cx="150" cy="250" r={206 - i * 34} fill={[a, d, b][(i + seed) % 3]} />
      ))}
      <circle cx="150" cy="250" r="20" fill="#111" />
    </>
  ),
  // 커뮤니티센터: 철판을 이어 붙인 벽
  T6: ([, a, b, d], seed) => (
    <>
      <path d="M24 86V250H276V86Z" fill={d} />
      {range(4).map((row) => range(7).map((i) => <path key={`${row}${i}`} d={`M${24 + i * 36} ${98 + row * 38}h36v38h-36Z`} fill={[a, b, d, a, d][(i * 3 + row * 2 + seed) % 5]} />))}
      <path d="M24 98c0-40 252-40 252 0" fill={b} />
      <path d="M104 168h92v46h-92Z" fill="#111" />
      <path d="M112 176h76v30h-76Z" fill={d} />
    </>
  ),
  // 공원 전체: 나란히 선 탱크들과 깃발
  park: ([, a, b, d], seed) => {
    const heights = [
      [120, 76, 150],
      [78, 138, 104],
      [146, 108, 70],
    ][seed % 3];
    return heights.map((top, i) => {
      const x = 14 + i * 94;
      const fill = [a, d, b][(i + seed) % 3];
      return (
        <g key={i}>
          <path d={`M${x + 42} ${top}V${top - 46}l34 13-34 13`} fill={[b, a, d][(i + seed) % 3]} />
          <path d={`M${x} ${top}V250h84V${top}Z`} fill={fill} />
          <path d={`M${x} ${top + 46}c14 12 70 12 84 0`} fill="none" />
          <ellipse cx={x + 42} cy={top} rx="42" ry="14" fill={fill} />
        </g>
      );
    });
  },
};

/** 공식 포스터가 있으면 그대로, 없으면 장소와 제목으로 그린 포스터 */
export function EventPoster({ event, priority, thumbnail, className }: { event: PosterEvent; priority?: boolean; thumbnail?: boolean; className?: string }) {
  if (thumbnail) className = "poster-thumb";
  const colors = posterColors(event.id);
  const drawn = (
    // 제목·날짜·장소는 옆에 글로도 있어서 화면 낭독기에는 읽히지 않게 한다
    <div aria-hidden className={cn("poster poster-drawn", className)} style={{ background: colors[0] }}>
      <p className="poster-title" style={{ fontSize: `${posterTitleSize(event.title)}cqw` }}>
        {event.title}
      </p>
      <p className="poster-info">
        {formatPeriod(event.startDate, event.endDate)}
        <br />
        {event.place}
      </p>
      <svg viewBox="0 0 300 250" preserveAspectRatio="xMidYMax slice" stroke="#111" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        {scenes[posterScene(event.place)](colors, event.id)}
      </svg>
    </div>
  );
  if (!event.image) return drawn;
  return (
    <PosterImage
      src={event.image}
      alt={thumbnail ? "" : `${event.title} 포스터`}
      width={540}
      height={764}
      sizes={thumbnail ? "64px" : "(min-width: 900px) 430px, 80vw"}
      priority={priority}
      className={cn("poster h-auto w-auto", className)}
      fallback={drawn}
    />
  );
}
