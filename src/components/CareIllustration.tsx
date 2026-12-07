/**
 * Original "soft 3D paper-cut" illustration for the Login hero: a little
 * house with a heart, and two simple rounded figures standing by it —
 * meant to read as "a community looking after its vulnerable households"
 * without depicting any specific real person. Built entirely from layered
 * SVG shapes (gradients + a flat drop shadow per shape to fake depth), no
 * external art or stock asset — every shape, color and composition here is
 * original, picked only to be warm/approachable rather than corporate.
 *
 * Palette is deliberately outside the app's primary/brand tokens (this is
 * a one-off illustration, not a reusable UI color) but the roof keeps the
 * brand gold family so the logo mark and this illustration still read as
 * the same identity.
 */
export function CareIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 170" className={className} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="ci-roof" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E3B35A" />
          <stop offset="1" stopColor="#B4832A" />
        </linearGradient>
        <linearGradient id="ci-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFBF2" />
          <stop offset="1" stopColor="#FCEFD2" />
        </linearGradient>
        <linearGradient id="ci-heart" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF9D85" />
          <stop offset="1" stopColor="#F2735A" />
        </linearGradient>
        <linearGradient id="ci-shirt-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4FC3AD" />
          <stop offset="1" stopColor="#2F9E8A" />
        </linearGradient>
        <linearGradient id="ci-shirt-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2C8FD6" />
          <stop offset="1" stopColor="#0A6CBF" />
        </linearGradient>
      </defs>

      {/* ground shadow */}
      <ellipse cx="110" cy="158" rx="78" ry="9" fill="#06243B" opacity="0.14" />

      {/* house body */}
      <rect x="62" y="70" width="80" height="62" rx="6" fill="url(#ci-wall)" />
      <rect x="62" y="70" width="80" height="62" rx="6" fill="#B4832A" opacity="0.06" />
      {/* roof */}
      <path d="M50 74 L102 34 L154 74 Z" fill="url(#ci-roof)" />
      <path d="M50 74 L102 34 L102 46 L62 76 Z" fill="#fff" opacity="0.12" />
      {/* door */}
      <rect x="92" y="98" width="20" height="34" rx="3" fill="#D99B45" />
      <circle cx="107" cy="115" r="1.6" fill="#FCEFD2" />
      {/* window */}
      <rect x="116" y="84" width="16" height="16" rx="3" fill="#CFEFE8" />
      <rect x="116" y="84" width="16" height="16" rx="3" fill="none" stroke="#B4832A" strokeWidth="1.5" opacity="0.5" />

      {/* heart badge on the roof */}
      <g transform="translate(93,46)">
        <path
          d="M9 17S0 11.3 0 5.4C0 2 2.6 0 5.3 0 7 0 8.3.8 9 2c.7-1.2 2-2 3.7-2C15.4 0 18 2 18 5.4 18 11.3 9 17 9 17Z"
          fill="url(#ci-heart)"
        />
      </g>

      {/* person A (caregiver) */}
      <g transform="translate(26,96)">
        <ellipse cx="14" cy="62" rx="14" ry="4" fill="#06243B" opacity="0.1" />
        <rect x="2" y="26" width="24" height="34" rx="11" fill="url(#ci-shirt-a)" />
        <circle cx="14" cy="14" r="13" fill="#C98A5E" />
        <path d="M2 14a12 12 0 0 1 24 0c-4-3-8-4-12-4s-8 1-12 4Z" fill="#4A3421" />
      </g>

      {/* person B (surveyor / อสม.) */}
      <g transform="translate(168,92)">
        <ellipse cx="14" cy="66" rx="14" ry="4" fill="#06243B" opacity="0.1" />
        <rect x="2" y="28" width="24" height="36" rx="11" fill="url(#ci-shirt-b)" />
        <circle cx="14" cy="15" r="13.5" fill="#8B5E3C" />
        <path d="M1 15a13 13 0 0 1 26 0c-4-3.5-8.5-5-13-5s-9 1.5-13 5Z" fill="#241B12" />
      </g>
    </svg>
  );
}
