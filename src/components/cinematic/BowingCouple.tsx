/**
 * 전통 혼례복을 입고 인사하는 신랑·신부 (직접 그린 단순한 SVG 일러스트)
 * - 신랑: 사모(검은 관모) + 청록 단령 + 금빛 흉배·각대
 * - 신부: 족두리·비녀 + 붉은 활옷 + 색동 소매, 한삼으로 가린 두 손, 연지곤지
 * 두 사람이 번갈아 고개 숙여 인사한다. (동작 줄이기 설정이면 멈춤)
 */
export function BowingCouple({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 190" role="img" aria-label="전통 혼례복을 입고 고개 숙여 인사하는 신랑과 신부" className={className}>
      {/* 바닥 그림자 */}
      <ellipse cx="72" cy="182" rx="40" ry="5" fill="#000" opacity="0.22" />
      <ellipse cx="168" cy="182" rx="44" ry="5" fill="#000" opacity="0.22" />

      {/* ── 신랑 ── */}
      <g className="bow-figure" style={{ transformOrigin: '72px 180px' }}>
        {/* 신발 */}
        <ellipse cx="62" cy="179" rx="8" ry="3.5" fill="#1b1714" />
        <ellipse cx="82" cy="179" rx="8" ry="3.5" fill="#1b1714" />
        {/* 단령 몸판 */}
        <path d="M52 86 Q72 80 92 86 L104 176 Q72 182 40 176 Z" fill="#3f7468" />
        <path d="M72 84 L72 178" stroke="#2f5a51" strokeWidth="1.2" />
        {/* 둥근 깃 */}
        <path d="M60 86 Q72 100 84 86" fill="none" stroke="#f3e6cf" strokeWidth="2.4" strokeLinecap="round" />
        {/* 흉배 */}
        <rect x="63" y="102" width="18" height="16" rx="1.5" fill="#c9a24e" />
        <circle cx="72" cy="110" r="4.2" fill="none" stroke="#f3e2b0" strokeWidth="1.2" />
        {/* 넓은 소매 (공수: 두 손을 모아 소매 속에) */}
        <path d="M52 90 Q34 104 38 132 Q56 142 72 136 Q62 118 58 96 Z" fill="#356357" />
        <path d="M92 90 Q110 104 106 132 Q88 142 72 136 Q82 118 86 96 Z" fill="#356357" />
        <path d="M42 130 Q57 138 72 134 Q87 138 102 130" fill="none" stroke="#f3e6cf" strokeWidth="1.6" opacity="0.8" />
        {/* 각대 */}
        <path d="M45 142 Q72 150 99 142" fill="none" stroke="#c9a24e" strokeWidth="3.2" strokeLinecap="round" />
        {/* 머리 (인사할 때 숙여짐) */}
        <g className="bow-head" style={{ transformOrigin: '72px 84px' }}>
          <rect x="67" y="74" width="10" height="10" fill="#efd5bb" />
          <circle cx="72" cy="62" r="16" fill="#f6e1ca" />
          {/* 사모: 관모 + 양쪽 뿔 */}
          <ellipse cx="51" cy="50" rx="9" ry="3.6" fill="#1b1714" transform="rotate(-14 51 50)" />
          <ellipse cx="93" cy="50" rx="9" ry="3.6" fill="#1b1714" transform="rotate(14 93 50)" />
          <path d="M56 58 Q56 40 72 38 Q88 40 88 58 Q72 53 56 58 Z" fill="#1b1714" />
          <path d="M62 46 Q72 34 82 46 Z" fill="#26201c" />
          {/* 감은 눈 · 미소 · 볼 */}
          <path d="M63 64 Q66 66.5 69 64" fill="none" stroke="#4a3426" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M75 64 Q78 66.5 81 64" fill="none" stroke="#4a3426" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M68.5 70.5 Q72 73 75.5 70.5" fill="none" stroke="#a5523f" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="62" cy="69" r="2.6" fill="#e9a08c" opacity="0.55" />
          <circle cx="82" cy="69" r="2.6" fill="#e9a08c" opacity="0.55" />
        </g>
      </g>

      {/* ── 신부 ── */}
      <g className="bow-figure bow-figure--late" style={{ transformOrigin: '168px 180px' }}>
        {/* 다홍 치마 */}
        <path d="M142 130 L134 178 Q168 184 202 178 L194 130 Z" fill="#8e2f35" />
        {/* 활옷 몸판 */}
        <path d="M150 88 Q168 82 186 88 L196 160 Q168 168 140 160 Z" fill="#bb4840" />
        <path d="M168 86 L168 162" stroke="#9c3a34" strokeWidth="1.2" />
        {/* 활옷 꽃무늬 */}
        <circle cx="156" cy="146" r="3" fill="#e8c46a" opacity="0.85" />
        <circle cx="180" cy="146" r="3" fill="#e8c46a" opacity="0.85" />
        <circle cx="168" cy="154" r="2.4" fill="#f3e2b0" opacity="0.85" />
        {/* 색동 소매 (두 팔을 들어 한삼으로 손을 가림) */}
        <g>
          <path d="M150 92 Q132 100 136 122 L158 120 Q156 104 158 94 Z" fill="#bb4840" />
          <path d="M186 92 Q204 100 200 122 L178 120 Q180 104 178 94 Z" fill="#bb4840" />
          <rect x="138" y="106" width="20" height="3.2" fill="#e8c46a" />
          <rect x="138" y="109.2" width="20" height="3.2" fill="#3f7468" />
          <rect x="138" y="112.4" width="20" height="3.2" fill="#3c5a8c" />
          <rect x="178" y="106" width="20" height="3.2" fill="#e8c46a" />
          <rect x="178" y="109.2" width="20" height="3.2" fill="#3f7468" />
          <rect x="178" y="112.4" width="20" height="3.2" fill="#3c5a8c" />
        </g>
        {/* 한삼 (흰 천으로 가린 두 손) */}
        <path d="M152 112 Q168 106 184 112 L182 130 Q168 135 154 130 Z" fill="#f7efe2" />
        <path d="M168 110 L168 133" stroke="#e2d6c3" strokeWidth="1" />
        {/* 머리 (인사할 때 숙여짐) */}
        <g className="bow-head" style={{ transformOrigin: '168px 86px' }}>
          <rect x="163" y="76" width="10" height="10" fill="#efd5bb" />
          {/* 비녀 */}
          <rect x="140" y="62" width="56" height="3" rx="1.5" fill="#d8b25a" />
          <circle cx="140" cy="63.5" r="3" fill="#d8b25a" />
          <circle cx="196" cy="63.5" r="3" fill="#d8b25a" />
          {/* 쪽진 머리 + 얼굴 */}
          <ellipse cx="168" cy="62" rx="18" ry="17" fill="#1b1714" />
          <circle cx="168" cy="65" r="15" fill="#f6e1ca" />
          <path d="M153 60 Q160 48 168 52 Q176 48 183 60 Q176 54 168 56 Q160 54 153 60 Z" fill="#1b1714" />
          {/* 족두리 */}
          <path d="M157 49 L160 38 L176 38 L179 49 Z" fill="#1b1714" />
          <circle cx="168" cy="36" r="3" fill="#d8b25a" />
          <circle cx="161.5" cy="42.5" r="1.6" fill="#e8c46a" />
          <circle cx="174.5" cy="42.5" r="1.6" fill="#e8c46a" />
          <circle cx="168" cy="44" r="1.6" fill="#bb4840" />
          {/* 감은 눈 · 미소 · 연지곤지 */}
          <path d="M160 66 Q163 68.5 166 66" fill="none" stroke="#4a3426" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M170 66 Q173 68.5 176 66" fill="none" stroke="#4a3426" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M165 72.5 Q168 74.5 171 72.5" fill="none" stroke="#a5523f" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="168" cy="59" r="1.8" fill="#d23a3a" />
          <circle cx="158.5" cy="71" r="2.4" fill="#d23a3a" />
          <circle cx="177.5" cy="71" r="2.4" fill="#d23a3a" />
        </g>
      </g>
    </svg>
  );
}
