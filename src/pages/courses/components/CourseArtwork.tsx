interface CourseArtworkProps {
  variant: 'calculus' | 'linear-algebra' | 'ai';
}

export function CourseArtwork({ variant }: CourseArtworkProps) {
  if (variant === 'calculus') {
    return (
      <svg
        viewBox="0 0 360 190"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full select-none"
        aria-hidden="true"
      >
        {/* Subtle decorative circles */}
        <circle cx="48" cy="170" r="56" fill="#FFFFFF" fillOpacity="0.1" />
        <circle cx="315" cy="36" r="46" fill="#FFFFFF" fillOpacity="0.09" />

        {/* Sparkles */}
        <path
          d="M210 38L213 46L221 49L213 52L210 60L207 52L199 49L207 46L210 38Z"
          fill="#FCD34D"
        />
        <path
          d="M174 148L176.5 154.5L183 157L176.5 159.5L174 166L171.5 159.5L165 157L171.5 154.5L174 148Z"
          fill="#FCD34D"
        />

        {/* Plus & Minus */}
        <path
          d="M52 80V116M34 98H70"
          stroke="#FFFFFF"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M66 136L96 130"
          stroke="#FFFFFF"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Integral f(x) dx */}
        <text
          x="110"
          y="124"
          fill="#FFFFFF"
          fontSize="68"
          fontFamily="Georgia, serif"
          fontStyle="italic"
          fontWeight="400"
        >
          ∫
        </text>
        <text
          x="148"
          y="112"
          fill="#FFFFFF"
          fontSize="30"
          fontFamily="Georgia, serif"
          fontStyle="italic"
          fontWeight="600"
        >
          f(x) dx
        </text>

        {/* Set-square ruler */}
        <g transform="translate(278 46) rotate(6)">
          <path
            d="M36 0L68 62H4L36 0Z"
            fill="#FCD34D"
            stroke="#B45309"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M36 22L50 50H22L36 22Z"
            fill="#22C59B"
            stroke="#B45309"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>

        {/* Cute blue calculator */}
        <g transform="translate(262 96) rotate(14)">
          <rect
            x="0"
            y="0"
            width="64"
            height="80"
            rx="14"
            fill="#4A78FF"
            stroke="#1E3A8A"
            strokeWidth="2.5"
          />
          <rect x="9" y="10" width="46" height="18" rx="5" fill="#DBEAFE" />
          <rect x="9" y="35" width="12" height="10" rx="3" fill="#93C5FD" />
          <rect x="26" y="35" width="12" height="10" rx="3" fill="#93C5FD" />
          <rect x="43" y="35" width="12" height="10" rx="3" fill="#FCD34D" />
          <rect x="9" y="50" width="12" height="10" rx="3" fill="#93C5FD" />
          <rect x="26" y="50" width="12" height="10" rx="3" fill="#93C5FD" />
          <rect x="43" y="50" width="12" height="22" rx="3" fill="#F45D32" />
          <rect x="9" y="64" width="29" height="8" rx="3" fill="#93C5FD" />
        </g>
      </svg>
    );
  }

  if (variant === 'linear-algebra') {
    return (
      <svg
        viewBox="0 0 360 190"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full select-none"
        aria-hidden="true"
      >
        <circle cx="52" cy="175" r="56" fill="#FFFFFF" fillOpacity="0.1" />
        <circle cx="290" cy="40" r="52" fill="#FFFFFF" fillOpacity="0.09" />

        {/* Sparkle */}
        <path
          d="M244 48L247 56L255 59L247 62L244 70L241 62L233 59L241 56L244 48Z"
          fill="#FCD34D"
        />

        {/* Matrix Brackets */}
        <path
          d="M72 64H56V146H72"
          stroke="#FFFFFF"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M180 64H196V146H180"
          stroke="#FFFFFF"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Matrix Numbers */}
        <text
          x="86"
          y="98"
          fill="#FFFFFF"
          fontSize="36"
          fontWeight="700"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          1
        </text>
        <text
          x="144"
          y="98"
          fill="#FFFFFF"
          fontSize="36"
          fontWeight="700"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          2
        </text>
        <text
          x="86"
          y="140"
          fill="#FFFFFF"
          fontSize="36"
          fontWeight="700"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          2
        </text>
        <text
          x="144"
          y="140"
          fill="#FFFFFF"
          fontSize="36"
          fontWeight="700"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          4
        </text>

        {/* Stacked Textbooks */}
        <g transform="translate(232 76)">
          {/* Bottom purple book */}
          <path
            d="M4 54L68 28L124 54L60 80L4 54Z"
            fill="#8B5CF6"
            stroke="#312E81"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M4 54V74L60 100V80L4 54Z"
            fill="#F5F3FF"
            stroke="#312E81"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M60 80V100L124 74V54L60 80Z"
            fill="#7C3AED"
            stroke="#312E81"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Top blue book */}
          <path
            d="M14 26L78 0L132 26L68 52L14 26Z"
            fill="#3B82F6"
            stroke="#1E3A8A"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M14 26V44L68 70V52L14 26Z"
            fill="#EFF6FF"
            stroke="#1E3A8A"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M68 52V70L132 44V26L68 52Z"
            fill="#2563EB"
            stroke="#1E3A8A"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    );
  }

  // AI-generated course artwork
  return (
    <svg
      viewBox="0 0 360 190"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full select-none"
      aria-hidden="true"
    >
      <circle cx="62" cy="168" r="56" fill="#FFFFFF" fillOpacity="0.1" />
      <circle cx="300" cy="38" r="48" fill="#FFFFFF" fillOpacity="0.1" />

      {/* Sparkles */}
      <path
        d="M90 66L94 78L106 82L94 86L90 98L86 86L74 82L86 78L90 66Z"
        fill="#FCD34D"
      />
      <path
        d="M276 58L279 66L287 69L279 72L276 80L273 72L265 69L273 66L276 58Z"
        fill="#FCD34D"
      />

      {/* Syllabus document card */}
      <g transform="translate(132 54)">
        <rect
          x="0"
          y="0"
          width="96"
          height="112"
          rx="18"
          fill="#FFFFFF"
          fillOpacity="0.95"
        />
        <rect x="18" y="22" width="44" height="8" rx="4" fill="#3B82F6" />
        <rect x="18" y="42" width="60" height="7" rx="3.5" fill="#CBD5E1" />
        <rect x="18" y="58" width="52" height="7" rx="3.5" fill="#CBD5E1" />
        <rect x="18" y="74" width="60" height="7" rx="3.5" fill="#CBD5E1" />
        <rect x="18" y="90" width="36" height="7" rx="3.5" fill="#9B6BFF" />
      </g>
    </svg>
  );
}
