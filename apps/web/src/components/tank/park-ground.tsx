// 탱크 지도의 바탕 그림. 리플렛 지도(public/images/leaflet_bg.jpg)의 지형을 같은 좌표로 따라 그렸다.
// 색과 선은 pop.css의 .park-ground
export const PARK_VIEW = { x: 120, y: 62, w: 478, h: 402 };

export function ParkGround() {
  return (
    <svg viewBox={`${PARK_VIEW.x} ${PARK_VIEW.y} ${PARK_VIEW.w} ${PARK_VIEW.h}`} className="park-ground" aria-hidden>
      <defs>
      <path id="park-ring" d="M206,188 L252,190 C285,174 308,175 332,179 C362,187 400,186 426,190 C468,197 480,226 467,264 C458,300 425,322 374,332 C340,326 300,302 275,284 C249,262 246,226 252,190"/>
      <path id="park-spur" d="M256,160 L252,190 M314,130 L320,176 M380,150 L392,186 M446,165 L436,192"/>
      <path id="park-gate" d="M374,326 L374,424 C374,442 384,449 404,450"/>
      <path id="park-plaza" d="M296,268 C304,246 322,240 350,240 L440,238 C432,258 448,280 436,304 C420,326 350,326 322,304 Z"/>
      </defs>
      {/* 산과 산책로 */}
      <path className="trail-o" d="M222,104 C230,90 248,80 270,79 L350,76 C372,77 384,88 398,94 L428,95 C448,98 462,108 470,120 L500,145 L562,199 C592,204 600,244 578,284 L480,340 L336,430 C312,418 306,396 303,372 L299,328 C296,313 286,308 270,300 C252,292 238,294 215,287 C190,280 172,254 150,242 C128,230 126,206 144,194 C166,178 186,152 200,132 Z"/>
      <path className="hill" d="M222,104 C230,90 248,80 270,79 L350,76 C372,77 384,88 398,94 L428,95 C448,98 462,108 470,120 L500,145 L562,199 C592,204 600,244 578,284 L480,340 L336,430 C312,418 306,396 303,372 L299,328 C296,313 286,308 270,300 C252,292 238,294 215,287 C190,280 172,254 150,242 C128,230 126,206 144,194 C166,178 186,152 200,132 Z"/>
      {/* 잔디 */}
      <path className="lawn" d="M248,190 C276,170 290,160 296,146 C310,134 336,138 348,150 C366,176 420,172 460,192 C492,212 500,240 520,252 L540,266 L400,448 L336,432 C314,420 308,396 305,372 L301,326 C290,304 256,288 247,256 C243,230 243,206 248,190 Z"/>
      {/* 찻길 */}
      <path className="road" d="M396,466 L532,262 L580,288 L462,466 Z"/>
      <path className="dash" d="M432,462 L556,277"/>
      <path className="cross" d="M424,424 L470,448" />
      {/* 길과 마당 */}
      <g className="path-o"><use href="#park-ring"/><use href="#park-spur"/><use href="#park-gate"/><use href="#park-plaza"/></g>
      <g className="path-i"><use href="#park-ring"/><use href="#park-spur"/><use href="#park-gate"/><use href="#park-plaza" className="plaza"/></g>
      {/* 계단 */}
      <path className="step" d="M306,244 L340,216 L358,216 L384,230 L440,228 L440,237 L380,237 L354,244 Z"/>
      {/* 건물 */}
      <rect className="b" x="412" y="203" width="24" height="15" rx="2"/>
      <rect className="b" x="326" y="346" width="30" height="20" rx="2"/>
      <path className="park" d="M404,384 L472,302 L488,314 L420,397 Z"/>
      {/* 나무 */}
      <g className="tree"><circle cx="172" cy="222" r="9"/><circle cx="190" cy="238" r="7"/><circle cx="212" cy="262" r="9"/><circle cx="270" cy="104" r="8"/><circle cx="285" cy="96" r="6"/><circle cx="410" cy="112" r="8"/><circle cx="512" cy="212" r="8"/><circle cx="530" cy="225" r="6"/><circle cx="558" cy="240" r="9"/><circle cx="322" cy="395" r="7"/><circle cx="336" cy="410" r="8"/></g>
      {/* 경기장 */}
      <circle className="stadium" cx="585" cy="452" r="62"/>
      {/* 글자 */}
      <g className="t"><text x="504" y="182">매봉산</text><text x="148" y="262" className="minor" transform="rotate(38 148 262)">산책로</text><text x="341" y="380" className="minor">안내동</text><text x="565" y="434">월드컵</text><text x="565" y="449">경기장</text></g>
      <g className="p"><circle cx="446" cy="350" r="10"/><text x="446" y="355">P</text></g>
      <g className="gate"><rect x="270" y="430" width="68" height="23" rx="11.5"/><path d="M344,441.500 h16 m-5,-5 l5,5 l-5,5"/><text x="304" y="446">주출입구</text></g>
    </svg>
  );
}
