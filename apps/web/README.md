# 문화비축기지 v2 — 웹

Next.js 16 (App Router) · Tailwind CSS v4 · shadcn/ui · lucide-react · next-themes

```bash
npm install
npm run dev   # http://localhost:3000 (실행 전 루트 v1/ 을 public/v1 로 복사)
npm run lint
npm run build
```

- 색상·폰트 토큰: `src/app/globals.css` ← [docs/04-design-system.md](../../docs/04-design-system.md)
- 다크 모드: `<html data-theme="light|dark">`, 기본값은 시스템 설정 (FN-104)
- v1 보기: `/v1/index.html`, 옛 주소(`/about.html` 등)는 새 주소로 308 이동 ([ADR-0010](../../docs/adr/0010-repo-structure-apps.md))
- 메인 화면은 아직 `src/lib/sample-data.ts`의 샘플 데이터를 쓴다. API 연결은 다음 단계.
