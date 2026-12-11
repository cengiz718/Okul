import React from 'react';

/**
 * Cheerful inline SVG illustrations matching the OKULUM visual theme.
 * Zero network dependencies — renders crisply offline on Phone, Tablet, and Android TV.
 */

export const CuteLambSvg: React.FC<{ className?: string }> = ({ className = 'w-44 h-44' }) => (
  <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
    {/* Fluffy cloud body */}
    <ellipse cx="100" cy="176" rx="54" ry="10" fill="rgba(22,101,52,0.18)" />
    <circle cx="82" cy="128" r="34" fill="#FFFBEB" stroke="#E5E7EB" strokeWidth="3" />
    <circle cx="118" cy="128" r="34" fill="#FFFBEB" stroke="#E5E7EB" strokeWidth="3" />
    <circle cx="100" cy="112" r="36" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="3" />
    <circle cx="66" cy="126" r="22" fill="#FFFBEB" />
    <circle cx="134" cy="126" r="22" fill="#FFFBEB" />
    {/* Little legs */}
    <rect x="74" y="150" width="12" height="24" rx="6" fill="#FED7AA" />
    <rect x="114" y="150" width="12" height="24" rx="6" fill="#FED7AA" />
    <rect x="73" y="168" width="14" height="7" rx="3" fill="#78350F" />
    <rect x="113" y="168" width="14" height="7" rx="3" fill="#78350F" />
    {/* Ears */}
    <ellipse cx="58" cy="76" rx="18" ry="10" transform="rotate(-24 58 76)" fill="#FED7AA" stroke="#FDBA74" strokeWidth="2.5" />
    <ellipse cx="142" cy="76" rx="18" ry="10" transform="rotate(24 142 76)" fill="#FED7AA" stroke="#FDBA74" strokeWidth="2.5" />
    <ellipse cx="58" cy="76" rx="10" ry="5" transform="rotate(-24 58 76)" fill="#FDA4AF" />
    <ellipse cx="142" cy="76" rx="10" ry="5" transform="rotate(24 142 76)" fill="#FDA4AF" />
    {/* Face */}
    <ellipse cx="100" cy="84" rx="35" ry="30" fill="#FFEDD5" stroke="#FDBA74" strokeWidth="2.5" />
    {/* Wooly top puff */}
    <circle cx="84" cy="54" r="14" fill="#FFFFFF" />
    <circle cx="100" cy="49" r="16" fill="#FFFFFF" />
    <circle cx="116" cy="54" r="14" fill="#FFFFFF" />
    {/* Big friendly eyes */}
    <circle cx="85" cy="81" r="7.5" fill="#1E293B" />
    <circle cx="115" cy="81" r="7.5" fill="#1E293B" />
    <circle cx="82.5" cy="78.5" r="2.6" fill="#FFFFFF" />
    <circle cx="112.5" cy="78.5" r="2.6" fill="#FFFFFF" />
    {/* Rosy cheeks */}
    <ellipse cx="73" cy="91" rx="6.5" ry="4" fill="#FCA5A5" opacity="0.7" />
    <ellipse cx="127" cy="91" rx="6.5" ry="4" fill="#FCA5A5" opacity="0.7" />
    {/* Nose & Smile */}
    <path d="M95 90 Q100 94 105 90" fill="none" stroke="#FB7185" strokeWidth="3" strokeLinecap="round" />
    <path d="M90 98 Q100 107 110 98" fill="none" stroke="#78350F" strokeWidth="2.8" strokeLinecap="round" />
    {/* Little daisy flower */}
    <circle cx="155" cy="162" r="5" fill="#FACC15" />
    <circle cx="155" cy="154" r="4" fill="#FFFFFF" />
    <circle cx="163" cy="162" r="4" fill="#FFFFFF" />
    <circle cx="155" cy="170" r="4" fill="#FFFFFF" />
    <circle cx="147" cy="162" r="4" fill="#FFFFFF" />
  </svg>
);

export const OrangeCatSvg: React.FC<{ className?: string }> = ({ className = 'w-40 h-40' }) => (
  <svg viewBox="0 0 180 190" className={className} aria-hidden="true">
    <ellipse cx="90" cy="174" rx="44" ry="8" fill="rgba(15,23,42,0.16)" />
    {/* Tail */}
    <path d="M126 146 Q160 135 152 102" fill="none" stroke="#F97316" strokeWidth="14" strokeLinecap="round" />
    <path d="M150 112 Q153 105 152 102" fill="none" stroke="#FEF3C7" strokeWidth="10" strokeLinecap="round" />
    {/* Body */}
    <ellipse cx="90" cy="134" rx="34" ry="38" fill="#FB923C" stroke="#EA580C" strokeWidth="2.5" />
    <ellipse cx="90" cy="138" rx="20" ry="26" fill="#FEF3C7" />
    {/* Waving Paw */}
    <ellipse cx="47" cy="116" rx="11" ry="14" transform="rotate(-25 47 116)" fill="#FB923C" stroke="#EA580C" strokeWidth="2" />
    <ellipse cx="130" cy="134" rx="11" ry="13" fill="#FB923C" stroke="#EA580C" strokeWidth="2" />
    {/* Feet */}
    <ellipse cx="73" cy="168" rx="12" ry="8" fill="#FEF3C7" stroke="#EA580C" strokeWidth="2" />
    <ellipse cx="107" cy="168" rx="12" ry="8" fill="#FEF3C7" stroke="#EA580C" strokeWidth="2" />
    {/* Ears */}
    <polygon points="48,66 56,28 80,50" fill="#FB923C" stroke="#EA580C" strokeWidth="2.5" strokeLinejoin="round" />
    <polygon points="132,66 124,28 100,50" fill="#FB923C" stroke="#EA580C" strokeWidth="2.5" strokeLinejoin="round" />
    <polygon points="54,60 59,36 74,50" fill="#FDA4AF" />
    <polygon points="126,60 121,36 106,50" fill="#FDA4AF" />
    {/* Head */}
    <ellipse cx="90" cy="76" rx="42" ry="36" fill="#FB923C" stroke="#EA580C" strokeWidth="2.5" />
    {/* Forehead tabby stripes */}
    <path d="M84 44 L86 55 M90 42 L90 56 M96 44 L94 55" stroke="#C2410C" strokeWidth="3.5" strokeLinecap="round" />
    {/* White muzzle */}
    <ellipse cx="90" cy="90" rx="22" ry="15" fill="#FEF3C7" />
    {/* Eyes */}
    <circle cx="72" cy="72" r="8" fill="#1E293B" />
    <circle cx="108" cy="72" r="8" fill="#1E293B" />
    <circle cx="69.5" cy="69" r="2.8" fill="#FFFFFF" />
    <circle cx="105.5" cy="69" r="2.8" fill="#FFFFFF" />
    {/* Cheeks */}
    <ellipse cx="58" cy="83" rx="6" ry="3.5" fill="#FCA5A5" opacity="0.75" />
    <ellipse cx="122" cy="83" rx="6" ry="3.5" fill="#FCA5A5" opacity="0.75" />
    {/* Nose & Whiskers */}
    <polygon points="86,84 94,84 90,89" fill="#FB7185" />
    <path d="M81 95 Q90 102 99 95" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M40 82 L58 85 M40 90 L58 90 M140 82 L122 85 M140 90 L122 90" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const HeroBoyCatScene: React.FC<{ className?: string }> = ({ className = 'w-full h-auto' }) => (
  <svg viewBox="0 0 220 260" className={className} aria-hidden="true">
    {/* Sunny sky circle glow */}
    <circle cx="110" cy="110" r="86" fill="rgba(255,255,255,0.45)" />
    {/* Smiling Schoolboy */}
    <ellipse cx="102" cy="242" rx="66" ry="10" fill="rgba(22,101,52,0.22)" />
    {/* Backpack straps */}
    <rect x="64" y="138" width="74" height="62" rx="18" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2.5" />
    {/* T-shirt / Overalls */}
    <rect x="74" y="140" width="54" height="58" rx="14" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" />
    <rect x="80" y="144" width="42" height="52" rx="10" fill="#2563EB" />
    {/* Legs & Shoes */}
    <rect x="82" y="196" width="16" height="34" rx="6" fill="#1E40AF" />
    <rect x="104" y="196" width="16" height="34" rx="6" fill="#1E40AF" />
    <ellipse cx="89" cy="232" rx="13" ry="7" fill="#DC2626" />
    <ellipse cx="113" cy="232" rx="13" ry="7" fill="#DC2626" />
    {/* Thumbs-up Left Arm */}
    <path d="M74 152 Q46 146 46 122" fill="none" stroke="#FDE68A" strokeWidth="14" strokeLinecap="round" />
    <circle cx="46" cy="116" r="10" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2" />
    <rect x="42" y="100" width="8" height="14" rx="4" fill="#FDE68A" stroke="#F59E0B" strokeWidth="1.5" />
    {/* Right Arm */}
    <path d="M128 152 Q146 164 148 182" fill="none" stroke="#FDE68A" strokeWidth="13" strokeLinecap="round" />
    {/* Head */}
    <circle cx="101" cy="86" r="44" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2.5" />
    {/* Hair */}
    <path
      d="M57 82 Q55 34 102 32 Q148 34 145 82 Q132 58 115 62 Q101 46 84 62 Q68 58 57 82 Z"
      fill="#78350F"
    />
    {/* Eyes */}
    <circle cx="85" cy="85" r="7" fill="#1E293B" />
    <circle cx="117" cy="85" r="7" fill="#1E293B" />
    <circle cx="83" cy="82.5" r="2.5" fill="#FFFFFF" />
    <circle cx="115" cy="82.5" r="2.5" fill="#FFFFFF" />
    {/* Cheeks & Big Smile */}
    <ellipse cx="72" cy="96" rx="7" ry="4" fill="#FCA5A5" opacity="0.7" />
    <ellipse cx="130" cy="96" rx="7" ry="4" fill="#FCA5A5" opacity="0.7" />
    <path d="M86 102 Q101 116 116 102 Z" fill="#FFFFFF" stroke="#B45309" strokeWidth="2" />
    {/* Cute Orange Cat by his feet */}
    <g transform="translate(120, 152) scale(0.5)">
      <ellipse cx="90" cy="134" rx="34" ry="38" fill="#FB923C" stroke="#EA580C" strokeWidth="3" />
      <ellipse cx="90" cy="138" rx="20" ry="24" fill="#FEF3C7" />
      <polygon points="50,66 56,28 80,50" fill="#FB923C" stroke="#EA580C" strokeWidth="3" />
      <polygon points="130,66 124,28 100,50" fill="#FB923C" stroke="#EA580C" strokeWidth="3" />
      <ellipse cx="90" cy="76" rx="40" ry="34" fill="#FB923C" stroke="#EA580C" strokeWidth="3" />
      <ellipse cx="90" cy="89" rx="20" ry="14" fill="#FEF3C7" />
      <circle cx="74" cy="72" r="7" fill="#1E293B" />
      <circle cx="106" cy="72" r="7" fill="#1E293B" />
      <circle cx="72" cy="70" r="2.5" fill="#FFFFFF" />
      <circle cx="104" cy="70" r="2.5" fill="#FFFFFF" />
      <polygon points="86,83 94,83 90,88" fill="#FB7185" />
    </g>
  </svg>
);

export const SolarSystemBannerSvg: React.FC<{ className?: string }> = ({ className = 'w-full h-44' }) => (
  <svg viewBox="0 0 420 200" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="spaceBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0F172A" />
        <stop offset="55%" stopColor="#1E1B4B" />
        <stop offset="100%" stopColor="#0284C7" />
      </linearGradient>
    </defs>
    <rect width="420" height="200" rx="20" fill="url(#spaceBg)" />
    {/* Stars */}
    {[
      [42, 28], [96, 18], [164, 42], [238, 22], [312, 34], [386, 26],
      [62, 165], [148, 178], [260, 170], [360, 158], [398, 92],
    ].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={i % 2 === 0 ? 2.2 : 1.5} fill="#FEF08A" opacity="0.85" />
    ))}
    {/* Orbit rings */}
    <ellipse cx="75" cy="105" rx="95" ry="52" fill="none" stroke="rgba(148,163,184,0.35)" strokeDasharray="5 5" />
    <ellipse cx="75" cy="105" rx="165" ry="72" fill="none" stroke="rgba(148,163,184,0.3)" strokeDasharray="5 5" />
    <ellipse cx="75" cy="105" rx="250" ry="88" fill="none" stroke="rgba(148,163,184,0.28)" strokeDasharray="5 5" />
    <ellipse cx="75" cy="105" rx="320" ry="102" fill="none" stroke="rgba(148,163,184,0.22)" strokeDasharray="5 5" />
    {/* Sun */}
    <circle cx="64" cy="104" r="44" fill="#F59E0B" opacity="0.28" />
    <circle cx="64" cy="104" r="32" fill="#FACC15" />
    {/* Mercury, Earth, Mars, Jupiter, Saturn */}
    <circle cx="132" cy="72" r="8" fill="#CBD5E1" />
    <circle cx="182" cy="118" r="14" fill="#38BDF8" />
    <path d="M174 114 Q182 108 190 116 Q183 126 176 122 Z" fill="#22C55E" />
    <circle cx="236" cy="68" r="11" fill="#EF4444" />
    <circle cx="294" cy="126" r="22" fill="#FDBA74" />
    <path d="M273 122 Q294 126 315 122 M275 132 Q294 136 313 132" stroke="#C2410C" strokeWidth="2.5" fill="none" />
    {/* Saturn */}
    <g transform="translate(362, 74)">
      <ellipse cx="0" cy="0" rx="26" ry="7" transform="rotate(-18)" fill="none" stroke="#FDE68A" strokeWidth="4" />
      <circle cx="0" cy="0" r="14" fill="#F59E0B" />
    </g>
  </svg>
);

export const MosqueSunsetSvg: React.FC<{ className?: string }> = ({ className = 'w-full h-44' }) => (
  <svg viewBox="0 0 420 200" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="sunsetBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="55%" stopColor="#FDE68A" />
        <stop offset="100%" stopColor="#FEF3C7" />
      </linearGradient>
    </defs>
    <rect width="420" height="200" rx="20" fill="url(#sunsetBg)" />
    {/* Warm Sun & Crescent */}
    <circle cx="315" cy="56" r="28" fill="#FFFFFF" opacity="0.65" />
    <path d="M72 34 A16 16 0 1 0 88 54 A12 12 0 1 1 72 34 Z" fill="#B45309" opacity="0.7" />
    {/* Mosque Domes & Minarets Silhouette */}
    <g fill="#B45309" opacity="0.88">
      {/* Left minaret */}
      <rect x="92" y="64" width="12" height="106" />
      <polygon points="90,64 106,64 98,38" />
      <rect x="88" y="84" width="20" height="5" rx="2" />
      {/* Right minaret */}
      <rect x="316" y="64" width="12" height="106" />
      <polygon points="314,64 330,64 322,38" />
      <rect x="312" y="84" width="20" height="5" rx="2" />
      {/* Side domes */}
      <path d="M126 122 Q152 86 178 122 Z" />
      <path d="M242 122 Q268 86 294 122 Z" />
      {/* Central grand dome */}
      <path d="M168 122 Q210 56 252 122 Z" />
      <rect x="208" y="42" width="4" height="16" />
      {/* Main building base */}
      <rect x="116" y="120" width="188" height="52" rx="4" />
    </g>
    {/* Arch windows */}
    <g fill="#FEF3C7">
      <path d="M198 172 L198 144 Q210 132 222 144 L222 172 Z" />
      <path d="M150 164 L150 146 Q158 138 166 146 L166 164 Z" />
      <path d="M254 164 L254 146 Q262 138 270 146 L270 164 Z" />
    </g>
    {/* Ground */}
    <rect x="0" y="168" width="420" height="32" fill="#D97706" opacity="0.45" />
  </svg>
);

export const SchoolHouseSvg: React.FC<{ className?: string }> = ({ className = 'w-28 h-28' }) => (
  <svg viewBox="0 0 140 130" className={className} aria-hidden="true">
    {/* Roof */}
    <polygon points="15,58 70,18 125,58" fill="#EF4444" stroke="#B91C1C" strokeWidth="3" strokeLinejoin="round" />
    {/* Bell tower */}
    <rect x="54" y="10" width="32" height="22" rx="4" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
    <polygon points="49,12 70,2 91,12" fill="#EF4444" stroke="#B91C1C" strokeWidth="2" />
    {/* Clock */}
    <circle cx="70" cy="40" r="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
    <path d="M70 40 L70 34 M70 40 L75 40" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
    {/* Walls */}
    <rect x="24" y="58" width="92" height="62" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
    {/* Windows */}
    <rect x="34" y="70" width="18" height="18" rx="3" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
    <rect x="88" y="70" width="18" height="18" rx="3" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
    {/* Door */}
    <path d="M58 120 L58 84 Q70 76 82 84 L82 120 Z" fill="#92400E" />
  </svg>
);
