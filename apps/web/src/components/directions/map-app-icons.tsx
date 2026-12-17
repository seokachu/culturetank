// 길찾기 목록에서 지도 앱을 알아보기 쉽게 하는 앱 아이콘 (이름이 옆에 있으므로 장식으로 처리)
const frame = "size-9 shrink-0 rounded-[10px] border-2 border-[#111]";

export function KakaoMapIcon() {
  return (
    <svg viewBox="0 0 40 40" className={frame} aria-hidden>
      <rect width="40" height="40" fill="#fae100" />
      <path fill="#007aff" fillRule="evenodd" d="M20 5a11 11 0 0 0-11 11c0 4 2 6.400 4.600 9.300 2.800 3.100 4.200 6 5.500 9.600.3.900 1.500.9 1.800 0 1.300-3.600 2.700-6.500 5.500-9.600C29 22.400 31 20 31 16A11 11 0 0 0 20 5Zm0 7.300a3.700 3.700 0 1 1 0 7.400 3.700 3.700 0 0 1 0-7.400Z" />
    </svg>
  );
}

export function NaverMapIcon() {
  return (
    <svg viewBox="0 0 40 40" className={frame} aria-hidden>
      <defs>
        <linearGradient id="naver-map-pin" x1="0" y1="0" x2="0" y2="1">
          <stop offset=".25" stopColor="#0a6cff" />
          <stop offset=".6" stopColor="#17c3c9" />
          <stop offset=".8" stopColor="#2bdd2f" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" fill="#fff" />
      <path fill="url(#naver-map-pin)" d="M20 4.500A11.800 11.800 0 0 0 8.200 16.300c0 3 1 5.200 2.700 7.700l7.600 11a1.800 1.800 0 0 0 3 0l7.600-11c1.700-2.500 2.700-4.700 2.700-7.700A11.800 11.800 0 0 0 20 4.500Z" />
      <path fill="#fff" d="M15.200 11.400h3.200l3.200 4.700v-4.700h3.200v9.600h-3.200l-3.200-4.700V21h-3.200z" />
    </svg>
  );
}

export function TmapIcon() {
  return (
    <svg viewBox="0 0 40 40" className={frame} aria-hidden>
      <defs>
        <linearGradient id="tmap-bar" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#ff47b5" />
          <stop offset="1" stopColor="#6b3dff" />
        </linearGradient>
        <linearGradient id="tmap-stem" x1="1" y1="0" x2=".2" y2="1">
          <stop offset=".1" stopColor="#35e8ac" />
          <stop offset=".7" stopColor="#0064ff" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" fill="#fff" />
      <path fill="url(#tmap-bar)" d="M7 8h20v6H7z" />
      <path fill="url(#tmap-stem)" d="M33 8v6h-4c-3.300 0-5.600 2.400-5.600 5.600V33h-6V19.600C17.400 12.600 22 8 29 8z" />
    </svg>
  );
}
