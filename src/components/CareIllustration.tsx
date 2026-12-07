/**
 * Original flat line-art illustration for the Login hero: a pair of cupped
 * hands holding up a small family group (an elder with a cane, an adult,
 * and a child) with a heart above them — meant to read as "the community
 * looking after its vulnerable households" without depicting any specific
 * real person, brand, or existing artwork. Every shape here is built from
 * scratch with plain SVG primitives (circles, rounded rects, bezier paths)
 * in a generic two-tone line-art style (ink-blue strokes, pale-blue fills,
 * one coral accent for the heart) — the same compositional idea you'll see
 * in countless generic "community care" icon sets, not a copy of any one
 * of them.
 */
export function CareIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" className={className} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="ci-heart" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF9D85" />
          <stop offset="1" stopColor="#F2735A" />
        </linearGradient>
      </defs>

      {/* cupped hands, meeting in the middle like a shallow bowl */}
      <g fill="#EAF3FB" stroke="#0A6CBF" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M50 152C30 152 18 140 18 122 18 110 26 102 36 102 42 102 46 106 48 112 44 116 42 122 44 128 46 136 50 140 58 142L58 152Z" />
        <path d="M110 152C130 152 142 140 142 122 142 110 134 102 124 102 118 102 114 106 112 112 116 116 118 122 116 128 114 136 110 140 102 142L102 142 102 152Z" />
      </g>

      {/* elder, with a cane */}
      <g>
        <line x1="40" y1="80" x2="35" y2="103" stroke="#0A6CBF" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="44" y="80" width="13" height="23" rx="6" fill="#FFFFFF" stroke="#0A6CBF" strokeWidth="3" />
        <circle cx="50.5" cy="72" r="7" fill="#FFFFFF" stroke="#0A6CBF" strokeWidth="3" />
      </g>

      {/* child */}
      <g>
        <rect x="100" y="84" width="12" height="19" rx="6" fill="#FFFFFF" stroke="#0A6CBF" strokeWidth="3" />
        <circle cx="106" cy="77" r="6" fill="#FFFFFF" stroke="#0A6CBF" strokeWidth="3" />
      </g>

      {/* adult, centered and tallest, holding the elder's and child's hands */}
      <g>
        <path d="M58 94L72 86" stroke="#0A6CBF" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M102 90L89 85" stroke="#0A6CBF" strokeWidth="3" strokeLinecap="round" fill="none" />
        <rect x="72" y="70" width="16" height="32" rx="8" fill="#FFFFFF" stroke="#0A6CBF" strokeWidth="3" />
        <circle cx="80" cy="61" r="8" fill="#FFFFFF" stroke="#0A6CBF" strokeWidth="3" />
      </g>

      {/* heart above the family */}
      <g transform="translate(66,30)">
        <path
          d="M14 27S0 17.5 0 8.3C0 3.2 4 0 8.2 0 10.8 0 13 1.3 14 3.2 15 1.3 17.2 0 19.8 0 24 0 28 3.2 28 8.3 28 17.5 14 27 14 27Z"
          fill="url(#ci-heart)"
        />
      </g>
    </svg>
  );
}
