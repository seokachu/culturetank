// 배포 주소. Vercel에서는 NEXT_PUBLIC_SITE_URL을 넣고, 없으면 로컬 주소를 쓴다.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
