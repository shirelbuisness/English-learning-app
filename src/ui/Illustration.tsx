import type { ReactElement } from 'react';

/**
 * Simple line illustrations keyed by content imageId. Bundled, so available offline.
 * "emoji:X" renders the emoji X from the device's system font (no network); emoji are temporary
 * placeholders until reviewed illustrations exist.
 */
const common = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function SittingPerson() {
  return (
    <g {...common}>
      {/* chair */}
      <path d="M70 40 V100 M70 70 H100 M100 70 V100" />
      {/* person */}
      <circle cx="58" cy="24" r="9" />
      <path d="M58 33 V68 H86 V96 M58 45 L76 55" />
    </g>
  );
}

const pictures: Record<string, () => ReactElement> = {
  'img.map': () => (
    <g {...common}>
      <path d="M14 28 L42 18 L74 28 L106 18 V92 L74 102 L42 92 L14 102 Z" />
      <path d="M42 18 V92 M74 28 V102" />
      <path d="M24 82 Q40 60 56 66 T88 44" strokeDasharray="5 6" />
      <path d="M84 36 L94 46 M94 36 L84 46" stroke="#dc2626" />
    </g>
  ),
  'img.mat': () => (
    <g {...common}>
      <rect x="22" y="38" width="76" height="46" rx="4" fill="#fde68a" />
      <path d="M22 52 H98 M22 70 H98" stroke="#b45309" />
      <path d="M28 84 V94 M40 84 V94 M52 84 V94 M64 84 V94 M76 84 V94 M88 84 V94" />
      <path d="M28 28 V38 M40 28 V38 M52 28 V38 M64 28 V38 M76 28 V38 M88 28 V38" />
    </g>
  ),
  'img.sit': () => (
    <g>
      <SittingPerson />
      <path d="M28 30 V70 M18 60 L28 70 L38 60" {...common} stroke="#2563eb" />
    </g>
  ),
  'img.sat': () => (
    <g>
      <g opacity="0.55">
        <SittingPerson />
      </g>
      {/* clock with backwards arrow = already happened */}
      <g {...common} stroke="#7c3aed">
        <circle cx="26" cy="26" r="14" />
        <path d="M26 18 V26 L32 30" />
        <path d="M8 46 Q20 56 34 46 M8 46 L12 38 M8 46 L16 50" />
      </g>
    </g>
  ),
  'img.tap': () => (
    <g {...common}>
      <path d="M10 90 H110" />
      <path d="M58 86 V44 Q58 38 64 38 Q70 38 70 44 V64 M70 58 Q76 54 82 58 V72 Q82 86 70 86 Z" />
      <path d="M40 72 Q34 80 40 88 M30 66 Q20 80 30 94" stroke="#2563eb" />
    </g>
  ),
  'img.pat': () => (
    <g {...common}>
      {/* a person's head and shoulder, and a hand gently patting the shoulder */}
      <circle cx="44" cy="38" r="16" />
      <path d="M14 104 Q16 66 44 62 Q72 66 76 104" />
      {/* hand resting on the shoulder */}
      <path d="M64 70 Q70 58 84 60 L104 64 M70 64 V54 M77 61 V50 M84 60 V50 M91 61 V53" fill="#fde68a" />
      <path d="M96 42 Q104 48 98 56 M88 36 Q98 40 96 48" stroke="#2563eb" />
    </g>
  ),
  'img.peg': () => (
    <g {...common}>
      {/* wall hook with a coat */}
      <path d="M10 30 H110" />
      <rect x="52" y="30" width="16" height="10" rx="2" fill="#a16207" />
      <path d="M60 40 V52 Q60 60 70 58" />
      <path d="M60 52 L40 66 V104 H80 V66 Z" fill="#1e293b" />
    </g>
  ),
  'img.log': () => (
    <g {...common}>
      <path d="M22 50 H96 M22 86 H96" />
      <path d="M22 50 Q10 68 22 86" fill="#d6a46a" />
      <ellipse cx="96" cy="68" rx="12" ry="18" fill="#f3d9a4" />
      <ellipse cx="96" cy="68" rx="5" ry="8" />
      <path d="M40 60 H70 M48 76 H84" stroke="#a16207" />
    </g>
  ),
  'img.rock': () => (
    <g {...common}>
      <path d="M10 98 H110" />
      <path d="M22 98 Q18 70 40 56 Q56 38 76 48 Q100 56 100 98 Z" fill="#cbd5e1" />
      <path d="M48 66 L58 74 M74 62 L80 72" />
    </g>
  ),
  'img.nap': () => (
    <g {...common}>
      {/* sofa */}
      <path d="M12 96 V66 H108 V96 M12 80 H108 M20 96 V104 M100 96 V104" />
      {/* sleeping person lying down */}
      <circle cx="30" cy="56" r="9" />
      <path d="M39 60 H94 Q100 60 100 66" />
      <path d="M26 56 Q30 59 34 56" />
      {/* sun: daytime nap, not night sleep */}
      <circle cx="98" cy="20" r="8" fill="#facc15" stroke="#eab308" />
      {/* zz drawn as shapes */}
      <path d="M48 22 H60 L48 34 H60 M66 10 H76 L66 20 H76" stroke="#2563eb" />
    </g>
  ),
  'img.pin': () => (
    <g {...common}>
      <circle cx="34" cy="34" r="12" fill="#dc2626" stroke="#dc2626" />
      <path d="M42 42 L100 100" strokeWidth={5} />
      <path d="M96 96 L102 102" strokeWidth={2} />
    </g>
  ),
  'img.pot': () => (
    <g {...common}>
      <path d="M22 50 H98 V92 Q98 102 88 102 H32 Q22 102 22 92 Z" fill="#cbd5e1" />
      <path d="M14 50 H106 M8 62 H22 M98 62 H112" />
      <path d="M48 50 V42 Q60 34 72 42 V50" />
      <path d="M44 30 Q40 22 46 14 M60 28 Q56 20 62 12 M76 30 Q72 22 78 14" stroke="#94a3b8" />
    </g>
  ),
  'img.mop': () => (
    <g {...common}>
      <path d="M84 10 L52 78" strokeWidth={5} />
      <path d="M52 78 L30 104 M52 78 L40 106 M52 78 L52 108 M52 78 L64 106 M52 78 L74 102" stroke="#0ea5e9" />
      <path d="M10 110 H110" stroke="#94a3b8" />
    </g>
  ),
  'img.dot': () => (
    <g>
      <rect x="16" y="16" width="88" height="88" rx="8" fill="none" stroke="#cbd5e1" strokeWidth={3} />
      <circle cx="60" cy="60" r="12" fill="currentColor" />
    </g>
  ),
  'img.sad': () => (
    <g {...common}>
      <circle cx="60" cy="60" r="44" fill="#fde68a" />
      <circle cx="44" cy="50" r="4" fill="currentColor" />
      <circle cx="76" cy="50" r="4" fill="currentColor" />
      <path d="M40 86 Q60 70 80 86" />
      <path d="M34 38 L48 42 M86 38 L72 42" />
    </g>
  ),
  'img.cat': () => (
    <g {...common}>
      <path d="M34 50 L30 22 L50 40 H70 L90 22 L86 50" fill="#fde68a" />
      <circle cx="60" cy="62" r="28" fill="#fde68a" />
      <circle cx="50" cy="58" r="3" fill="currentColor" />
      <circle cx="70" cy="58" r="3" fill="currentColor" />
      <path d="M56 68 L60 72 L64 68 M60 72 V76" />
      <path d="M40 70 L18 66 M40 74 L18 78 M80 70 L102 66 M80 74 L102 78" />
    </g>
  ),
  'img.cap': () => (
    <g {...common}>
      <path d="M26 74 Q26 34 64 34 Q96 34 96 74 Z" fill="#60a5fa" />
      <path d="M26 74 H108 Q112 82 100 84 H26 Z" fill="#2563eb" />
      <circle cx="62" cy="32" r="4" fill="currentColor" />
    </g>
  ),
  'img.gap': () => (
    <g {...common}>
      {/* two blocks with an empty space between them */}
      <rect x="10" y="44" width="38" height="44" rx="4" fill="#cbd5e1" />
      <rect x="72" y="44" width="38" height="44" rx="4" fill="#cbd5e1" />
      <path d="M52 66 H68 M52 66 L58 60 M52 66 L58 72 M68 66 L62 60 M68 66 L62 72" stroke="#2563eb" />
      <path d="M10 96 H110" stroke="#94a3b8" />
    </g>
  ),
  'img.dig': () => (
    <g {...common}>
      <path d="M10 92 Q40 84 60 92 T110 92" stroke="#92400e" />
      <path d="M78 20 L58 76" strokeWidth={5} />
      <path d="M50 70 L66 76 L60 96 Q52 100 46 92 Z" fill="#94a3b8" />
      <path d="M72 18 H86" strokeWidth={5} />
      <path d="M30 82 Q24 72 32 66 M86 82 Q94 72 88 66" stroke="#92400e" />
    </g>
  ),
  'img.kid': () => (
    <g {...common}>
      <circle cx="60" cy="30" r="13" fill="#fde68a" />
      <path d="M60 43 V76 M60 52 L40 66 M60 52 L80 66 M60 76 L46 102 M60 76 L74 102" />
      <path d="M54 30 h0 M66 30 h0" strokeWidth={5} />
      <path d="M55 36 Q60 40 65 36" />
    </g>
  ),
  'img.kit': () => (
    <g {...common}>
      <rect x="18" y="36" width="84" height="62" rx="8" fill="#ffffff" />
      <path d="M46 36 V26 H74 V36" />
      {/* red Magen David, as on Israeli first-aid kits */}
      <path d="M60 50 L74 74 H46 Z M60 84 L46 60 H74 Z" stroke="#dc2626" strokeWidth={4} />
    </g>
  ),
};

export function Illustration({ imageId, className = 'h-28 w-28' }: { imageId: string; className?: string }) {
  if (imageId.startsWith('emoji:')) {
    return (
      <svg viewBox="0 0 120 120" className={className} role="img" aria-hidden="true">
        <text x="60" y="64" textAnchor="middle" dominantBaseline="central" fontSize="84">
          {imageId.slice('emoji:'.length)}
        </text>
      </svg>
    );
  }
  const Picture = pictures[imageId];
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-hidden="true">
      {Picture ? <Picture /> : <text x="60" y="64" textAnchor="middle">?</text>}
    </svg>
  );
}
