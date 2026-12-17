import saved from "@/lib/saved-posters.json";
import { SEOUL_POSTER } from "@/lib/seoul-events";

// 공식 포스터가 없는 행사에 그려 넣는 포스터의 색과 그림을 고른다. 같은 행사는 늘 같은 포스터가 나온다.

export type PosterScene = "T0" | "T1" | "T2" | "T3" | "T4" | "T5" | "T6" | "park";

/** 장소 이름에서 처음 나오는 공간을 고른다. "문화마당"은 T0, 공간 이름이 없으면 공원 전체 */
export function posterScene(place: string): PosterScene {
  const found = place.match(/T[0-6](?!\d)|문화마당/)?.[0];
  return found === "문화마당" ? "T0" : ((found as PosterScene | undefined) ?? "park");
}

// [바탕, 그림 1, 그림 2, 그림 3]
const PALETTES = [
  ["var(--pop-yellow)", "var(--pop-pink)", "var(--pop-blue)", "#fff"],
  ["var(--pop-pink)", "var(--pop-yellow)", "var(--pop-mint)", "#fff"],
  ["var(--pop-mint)", "var(--pop-orange)", "var(--pop-yellow)", "#fff"],
  ["var(--pop-blue)", "var(--pop-yellow)", "var(--pop-pink)", "#fff"],
  ["var(--pop-orange)", "var(--pop-blue)", "var(--pop-yellow)", "#fff"],
  ["#fffaf0", "var(--pop-mint)", "var(--pop-pink)", "var(--pop-yellow)"],
] as const;

export const posterColors = (seed: number) => PALETTES[Math.abs(seed) % PALETTES.length];

/** 긴 제목은 작게 */
export function posterTitleSize(title: string) {
  const longest = Math.max(...title.split(/\s+/).map((w) => [...w].reduce((n, c) => n + (/[ᄀ-￿]/.test(c) ? 1 : 0.62), 0)));
  const total = [...title].reduce((n, c) => n + (/[ᄀ-￿]/.test(c) ? 1 : 0.62), 0);
  const byLength = total <= 10 ? 17 : total <= 18 ? 13.5 : total <= 28 ? 10.5 : 8.6;
  return Math.min(byLength, 86 / longest);
}

const savedIds = new Set(saved);
/** 우리 사이트에 저장해 둔 서울시 포스터(scripts/save-posters.mjs)가 있으면 그 주소로 바꾼다 */
export function posterSrc(imageUrl: string | null) {
  const id = imageUrl?.startsWith(SEOUL_POSTER) ? imageUrl.slice(SEOUL_POSTER.length) : null;
  return id && savedIds.has(id) ? `/images/posters/${id}.jpg` : imageUrl || null;
}
