// 탱크 지도의 바탕 그림. 공원에 있는 것(언덕, 둥근 길, 마당, 찻길, 경기장)만 간단한 도형으로 직접 그린 약도라
// 실제 축척이나 지형과는 다르다. 색과 선은 pop.css의 .park-ground
export const PARK_VIEW = { x: 120, y: 62, w: 478, h: 402 };

const trees = [
  [150, 262, 9], [168, 278, 7], [186, 296, 9], [252, 92, 8], [268, 84, 6], [420, 92, 8],
  [508, 196, 8], [524, 210, 6], [530, 246, 9], [236, 338, 8], [252, 354, 7],
];

export function ParkGround() {
  return (
    <svg viewBox={`${PARK_VIEW.x} ${PARK_VIEW.y} ${PARK_VIEW.w} ${PARK_VIEW.h}`} className="park-ground" aria-hidden>
      <defs>
        <ellipse id="park-ring" cx="336" cy="246" rx="132" ry="66" />
        <path id="park-spur" d="M196,214 H222 M236,150 L262,204 M308,118 V186 M384,122 L374,186 M452,160 L424,204" />
        <path id="park-gate" d="M336,312 V436" />
        <circle id="park-plaza" cx="370" cy="278" r="52" />
      </defs>
      {/* 언덕과 산책로 */}
      <ellipse className="trail-o" cx="336" cy="236" rx="206" ry="158" />
      <ellipse className="hill" cx="336" cy="236" rx="206" ry="158" />
      {/* 잔디 */}
      <ellipse className="lawn" cx="336" cy="262" rx="168" ry="108" />
      {/* 찻길 */}
      <path className="road" d="M120,428 H598 V464 H120 Z" />
      <path className="dash" d="M128,446 H598" />
      {/* 길과 마당 */}
      <g className="path-o"><use href="#park-ring" /><use href="#park-spur" /><use href="#park-gate" /><use href="#park-plaza" /></g>
      <g className="path-i"><use href="#park-ring" /><use href="#park-spur" /><use href="#park-gate" /><use href="#park-plaza" className="plaza" /></g>
      {/* 건물과 주차장 */}
      <rect className="b" x="282" y="344" width="34" height="22" rx="3" />
      <rect className="park" x="384" y="340" width="72" height="34" rx="6" />
      {/* 나무 */}
      <g className="tree">{trees.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />)}</g>
      {/* 경기장 */}
      <circle className="stadium" cx="560" cy="386" r="52" />
      {/* 글자 */}
      <g className="t"><text x="506" y="108">매봉산</text><text x="299" y="382" className="minor">안내동</text><text x="560" y="383">월드컵</text><text x="560" y="398">경기장</text></g>
      <g className="p"><circle cx="420" cy="357" r="10" /><text x="420" y="362">P</text></g>
      <g className="gate"><rect x="218" y="396" width="88" height="25" rx="12.5" /><path d="M312,408.5 h16 m-5,-5 l5,5 l-5,5" /><text x="262" y="413">주출입구</text></g>
    </svg>
  );
}
