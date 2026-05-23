type Props = {
  flagText?: string;
  className?: string;
};

export function Starship({ flagText = "Standing by…", className }: Props) {
  return (
    <div className={className} aria-label="Starship rocket with meeting flag">
      <svg
        viewBox="0 0 360 140"
        width="420"
        height="auto"
        xmlns="http://www.w3.org/2000/svg"
        style={{ filter: "drop-shadow(0 8px 24px rgba(80,140,255,0.35))" }}
      >
        <defs>
          {/* Brushed steel hull */}
          <linearGradient id="hull" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#f4f6fa" />
            <stop offset="35%" stopColor="#cfd4dc" />
            <stop offset="55%" stopColor="#9aa2af" />
            <stop offset="100%" stopColor="#e6e9ee" />
          </linearGradient>
          <linearGradient id="hullShine" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.65)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
          {/* Black heat tiles */}
          <pattern id="tiles" width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill="#0a0a0c" />
            <path d="M0 6 L6 0" stroke="#1a1a1f" strokeWidth="0.6" />
            <path d="M0 0 L6 6" stroke="#1a1a1f" strokeWidth="0.6" />
          </pattern>
          {/* Engine flame */}
          <radialGradient id="flame" cx="50%" cy="20%" r="80%">
            <stop offset="0%" stopColor="#fffbe6" />
            <stop offset="35%" stopColor="#ffcc55" />
            <stop offset="70%" stopColor="#ff6a1a" />
            <stop offset="100%" stopColor="rgba(255,80,0,0)" />
          </radialGradient>
          {/* Flag fabric */}
          <linearGradient id="flagGrad" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#ffe34a" />
            <stop offset="100%" stopColor="#f5b800" />
          </linearGradient>
        </defs>

        {/* Mast (rocket flies horizontally; the mast trails behind the nose) */}
        <line x1="230" y1="40" x2="298" y2="22" stroke="#3a3f49" strokeWidth="1.4" />

        {/* Flag (waves while attached to mast). Outer <g> holds the position;
            inner <g> gets the CSS skew animation so it doesn't override the translate. */}
        <g transform="translate(232 22)">
          <g className="flag-wave">
            <path d="M0,0 L96,-2 L92,22 L4,20 Z" fill="url(#flagGrad)" stroke="#a37a00" strokeWidth="0.8" />
            <text
              x="48"
              y="14"
              textAnchor="middle"
              fontFamily="ui-sans-serif, -apple-system, Helvetica, Arial, sans-serif"
              fontWeight="700"
              fontSize="9.2"
              fill="#1c1300"
              style={{ letterSpacing: "0.1px" }}
            >
              {truncate(flagText, 22)}
            </text>
          </g>
        </g>

        {/* Rocket body — pointed nose RIGHT, engines LEFT (it flies right) */}
        {/* Body */}
        <path
          d="M40,40 H230 L295,55 L230,70 H40 Z"
          fill="url(#hull)"
          stroke="#7b818c"
          strokeWidth="0.8"
        />
        {/* Shine highlight */}
        <path d="M50,42 H225 L235,46 H50 Z" fill="url(#hullShine)" opacity="0.7" />

        {/* Black tile belly (heat shield) */}
        <path d="M70,55 H225 L260,57 L225,63 H70 Z" fill="url(#tiles)" opacity="0.95" />

        {/* Tile band seams */}
        <line x1="80" y1="55" x2="255" y2="57" stroke="#1f1f25" strokeWidth="0.4" />
        <line x1="80" y1="63" x2="225" y2="63" stroke="#1f1f25" strokeWidth="0.4" />

        {/* Forward fin */}
        <path d="M180,40 L210,18 L226,28 L210,40 Z" fill="#b7bcc6" stroke="#6f7682" strokeWidth="0.7" />
        {/* Aft fin (large) */}
        <path d="M50,70 L20,108 L58,80 Z" fill="#b7bcc6" stroke="#6f7682" strokeWidth="0.7" />
        <path d="M58,30 L26,8 L74,40 Z" fill="#b7bcc6" stroke="#6f7682" strokeWidth="0.7" />

        {/* Side thruster RCS dot */}
        <circle cx="265" cy="55" r="1.6" fill="#fff" opacity="0.7" />
        <circle cx="100" cy="46" r="1.2" fill="#fff" opacity="0.5" />

        {/* SpaceX-style wordmark */}
        <text
          x="135"
          y="52"
          textAnchor="middle"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fontSize="6"
          letterSpacing="2"
          fill="#1a1a22"
          opacity="0.55"
        >
          STARSHIP
        </text>

        {/* Engine cluster (left side = back of rocket) */}
        <g>
          {[44, 51, 58].map((cy, i) => (
            <circle key={i} cx="40" cy={cy} r="3.2" fill="#0a0a0c" stroke="#3a3f49" strokeWidth="0.6" />
          ))}
          <circle cx="40" cy="65" r="3.2" fill="#0a0a0c" stroke="#3a3f49" strokeWidth="0.6" />
        </g>

        {/* Engine plumes */}
        <g className="plume">
          <ellipse cx="22" cy="55" rx="22" ry="6" fill="url(#flame)" />
          <ellipse cx="14" cy="55" rx="14" ry="3.5" fill="#fffbe6" opacity="0.9" />
        </g>
        <g className="plume" style={{ animationDelay: "0.04s" }}>
          <ellipse cx="22" cy="46" rx="14" ry="3.2" fill="url(#flame)" />
        </g>
        <g className="plume" style={{ animationDelay: "0.07s" }}>
          <ellipse cx="22" cy="64" rx="14" ry="3.2" fill="url(#flame)" />
        </g>
      </svg>
    </div>
  );
}

function truncate(s: string, n: number) {
  if (s.length <= n) return s;
  return s.slice(0, n - 1) + "…";
}
