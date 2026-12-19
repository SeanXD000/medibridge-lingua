import { useId } from 'react';

/**
 * Hand-drawn SVG scenes for patient-facing care steps.
 * They contain only numbers and symbols (no words), so they read the same
 * in every patient language.
 */

interface SceneProps {
  title: string;
}

function useSvgId(prefix: string): string {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

/** Diabetes / hypoglycemia first aid: glucose meter, sugar cubes, juice, 15-minute timer. */
export function DiabetesCareScene({ title }: SceneProps) {
  const bg = useSvgId('dm-bg');
  const juice = useSvgId('dm-juice');

  return (
    <svg
      viewBox="0 0 400 300"
      role="img"
      aria-label={title}
      className="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{title}</title>
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF7ED" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <linearGradient id={juice} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="100%" stopColor="#F97316" />
        </linearGradient>
      </defs>

      <rect width="400" height="300" fill={`url(#${bg})`} />
      <circle cx="350" cy="40" r="46" fill="#FDE68A" opacity="0.6" />
      <circle cx="30" cy="270" r="54" fill="#FED7AA" opacity="0.55" />
      <path d="M0 250 Q100 225 200 245 T400 238 V300 H0 Z" fill="#FFEDD5" />

      {/* Glucose meter */}
      <g transform="translate(34 64)">
        <rect x="28" y="-22" width="18" height="34" rx="3" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="2" />
        <rect x="31" y="-20" width="12" height="8" rx="1.5" fill="#FB7185" />
        <rect x="0" y="0" width="104" height="156" rx="24" fill="#0F766E" />
        <rect x="6" y="6" width="92" height="144" rx="19" fill="none" stroke="#14B8A6" strokeWidth="2" opacity="0.6" />
        <rect x="14" y="22" width="76" height="62" rx="10" fill="#ECFDF5" />
        <text x="52" y="64" textAnchor="middle" fontSize="34" fontWeight="800" fill="#0F172A" fontFamily="ui-monospace, monospace">70</text>
        <text x="52" y="78" textAnchor="middle" fontSize="9" fontWeight="600" fill="#64748B" fontFamily="system-ui, sans-serif">mg/dL</text>
        <circle cx="34" cy="114" r="11" fill="#5EEAD4" />
        <circle cx="70" cy="114" r="11" fill="#99F6E4" />
        {/* Blood drop */}
        <g className="mb-float">
          <path d="M112 -6 C112 -6 98 12 98 22 a14 14 0 0 0 28 0 C126 12 112 -6 112 -6 Z" fill="#EF4444" />
          <ellipse cx="106" cy="20" rx="3" ry="5" fill="#FECACA" />
        </g>
      </g>

      {/* Sugar cubes */}
      <g transform="translate(166 150)">
        {[
          [0, 30],
          [40, 30],
          [20, -4],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
            <polygon points="0,10 18,0 36,10 18,20" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            <polygon points="0,10 18,20 18,44 0,34" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
            <polygon points="36,10 18,20 18,44 36,34" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.5" />
            <circle cx="9" cy="24" r="1.5" fill="#CBD5E1" />
            <circle cx="27" cy="27" r="1.5" fill="#94A3B8" />
          </g>
        ))}
      </g>
      <text x="204" y="250" textAnchor="middle" fontSize="18" fontWeight="800" fill="#EA580C" fontFamily="system-ui, sans-serif">×3</text>

      {/* Juice glass */}
      <g transform="translate(176 62)">
        <line x1="40" y1="-12" x2="30" y2="30" stroke="#F43F5E" strokeWidth="5" strokeLinecap="round" />
        <path d="M0 0 H56 L50 62 Q49 70 41 70 H15 Q7 70 6 62 Z" fill="#FFFFFF" opacity="0.85" stroke="#CBD5E1" strokeWidth="2" />
        <path d="M3 28 H53 L50 62 Q49 68 41 68 H15 Q7 68 6 62 Z" fill={`url(#${juice})`} />
        <circle cx="18" cy="44" r="3" fill="#FFEDD5" opacity="0.8" />
        <circle cx="34" cy="54" r="2" fill="#FFEDD5" opacity="0.8" />
        <circle cx="64" cy="8" r="13" fill="#FB923C" stroke="#FFFFFF" strokeWidth="3" />
        <path d="M64 -5 V21 M51 8 H77" stroke="#FFEDD5" strokeWidth="2" />
      </g>

      {/* 15-minute timer */}
      <g transform="translate(318 150)">
        <rect x="-8" y="-62" width="16" height="12" rx="3" fill="#0F766E" />
        <circle r="52" fill="#FFFFFF" stroke="#0F766E" strokeWidth="6" />
        {/* quarter sweep = 15 minutes */}
        <path d="M0 0 V-42 A42 42 0 0 1 42 0 Z" fill="#5EEAD4" opacity="0.7" />
        <text x="0" y="12" textAnchor="middle" fontSize="34" fontWeight="800" fill="#0F172A" fontFamily="ui-monospace, monospace">15</text>
        <text x="0" y="32" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F766E" fontFamily="system-ui, sans-serif">min</text>
      </g>

      {/* Sparkles */}
      <g fill="#F59E0B" className="mb-twinkle">
        <path d="M300 40 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 Z" />
        <path d="M150 40 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 Z" />
      </g>
    </svg>
  );
}

/** Blood pressure: home monitor reading 120/80, arm cuff, 7-day morning/evening calendar. */
export function BloodPressureScene({ title }: SceneProps) {
  const bg = useSvgId('bp-bg');

  return (
    <svg
      viewBox="0 0 400 300"
      role="img"
      aria-label={title}
      className="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{title}</title>
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EFF6FF" />
          <stop offset="100%" stopColor="#E0F2FE" />
        </linearGradient>
      </defs>

      <rect width="400" height="300" fill={`url(#${bg})`} />
      <circle cx="360" cy="260" r="60" fill="#BAE6FD" opacity="0.5" />
      <circle cx="40" cy="36" r="40" fill="#DBEAFE" opacity="0.8" />
      <path d="M0 252 Q120 232 220 250 T400 244 V300 H0 Z" fill="#DBEAFE" />

      {/* Arm with cuff */}
      <g transform="translate(18 188)">
        <path d="M0 0 H150 Q176 0 182 18 Q188 36 166 40 H0 Z" fill="#FDBA74" />
        <path d="M150 6 Q168 8 170 20" stroke="#FB923C" strokeWidth="3" fill="none" strokeLinecap="round" />
        <rect x="34" y="-8" width="76" height="56" rx="12" fill="#2563EB" />
        <rect x="34" y="-8" width="76" height="12" rx="6" fill="#1D4ED8" />
        <path d="M46 16 H98 M46 30 H98" stroke="#60A5FA" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* Tube */}
      <path d="M72 180 C72 130 110 150 128 126" stroke="#475569" strokeWidth="5" fill="none" strokeLinecap="round" />

      {/* Monitor */}
      <g transform="translate(118 44)">
        <rect x="0" y="0" width="140" height="120" rx="22" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="5" />
        <rect x="16" y="14" width="108" height="72" rx="10" fill="#0F172A" />
        <text x="104" y="48" textAnchor="end" fontSize="30" fontWeight="800" fill="#4ADE80" fontFamily="ui-monospace, monospace">120</text>
        <text x="104" y="78" textAnchor="end" fontSize="24" fontWeight="800" fill="#86EFAC" fontFamily="ui-monospace, monospace">80</text>
        <g transform="translate(34 64)">
          <g className="mb-pulse">
            <path d="M0 4 C0 -4 10 -6 12 2 C14 -6 24 -4 24 4 C24 12 12 20 12 20 C12 20 0 12 0 4 Z" fill="#F43F5E" />
          </g>
        </g>
        <circle cx="48" cy="102" r="8" fill="#2563EB" />
        <circle cx="92" cy="102" r="8" fill="#93C5FD" />
      </g>

      {/* Calendar: 7 days, morning + evening */}
      <g transform="translate(282 70)">
        <rect x="0" y="0" width="96" height="112" rx="16" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
        <path d="M0 16 Q0 0 16 0 H80 Q96 0 96 16 V30 H0 Z" fill="#0EA5E9" />
        <rect x="22" y="-8" width="8" height="18" rx="4" fill="#0369A1" />
        <rect x="66" y="-8" width="8" height="18" rx="4" fill="#0369A1" />
        <text x="48" y="80" textAnchor="middle" fontSize="44" fontWeight="800" fill="#0F172A" fontFamily="ui-monospace, monospace">7</text>
        {/* Sun */}
        <g transform="translate(24 128)">
          <circle r="11" fill="#FBBF24" />
          <path d="M0 -18 V-14 M0 14 V18 M-18 0 H-14 M14 0 H18 M-12.7 -12.7 L-10 -10 M10 10 L12.7 12.7 M-12.7 12.7 L-10 10 M10 -10 L12.7 -12.7" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        </g>
        {/* Moon */}
        <g transform="translate(72 128)">
          <path d="M6 -12 A13 13 0 1 0 8 12 A10 10 0 1 1 6 -12 Z" fill="#6366F1" />
          <circle cx="12" cy="-8" r="2" fill="#A5B4FC" />
        </g>
      </g>
    </svg>
  );
}

/** Eye care: eye drop falling into the eye, 5-minute gap timer, protective eye shield. */
export function EyeCareScene({ title }: SceneProps) {
  const bg = useSvgId('eye-bg');

  return (
    <svg
      viewBox="0 0 400 300"
      role="img"
      aria-label={title}
      className="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{title}</title>
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ECFEFF" />
          <stop offset="100%" stopColor="#CCFBF1" />
        </linearGradient>
      </defs>

      <rect width="400" height="300" fill={`url(#${bg})`} />
      <circle cx="40" cy="40" r="44" fill="#A5F3FC" opacity="0.5" />
      <circle cx="370" cy="270" r="56" fill="#99F6E4" opacity="0.5" />
      <path d="M0 256 Q110 236 210 254 T400 246 V300 H0 Z" fill="#CFFAFE" />

      {/* Eye */}
      <g transform="translate(0 20)">
        <path d="M56 170 Q150 86 244 170 Q150 254 56 170 Z" fill="#FFFFFF" stroke="#0F766E" strokeWidth="6" strokeLinejoin="round" />
        <circle cx="150" cy="170" r="40" fill="#0EA5E9" />
        <circle cx="150" cy="170" r="26" fill="#0369A1" opacity="0.5" />
        <circle cx="150" cy="170" r="17" fill="#0F172A" />
        <circle cx="140" cy="158" r="7" fill="#FFFFFF" />
        <path d="M92 132 L82 116 M122 116 L117 98 M150 112 V94 M178 116 L183 98 M208 132 L218 116" stroke="#0F766E" strokeWidth="5" strokeLinecap="round" />
      </g>

      {/* Eye drop bottle, tilted */}
      <g transform="translate(190 8) rotate(28)">
        <rect x="0" y="24" width="40" height="62" rx="10" fill="#FFFFFF" stroke="#0F766E" strokeWidth="4" />
        <rect x="0" y="44" width="40" height="18" fill="#14B8A6" />
        <path d="M10 24 L14 8 H26 L30 24 Z" fill="#E2E8F0" stroke="#0F766E" strokeWidth="3" strokeLinejoin="round" />
        <rect x="17" y="0" width="6" height="10" rx="3" fill="#0F766E" />
      </g>

      {/* Falling drop */}
      <g className="mb-float">
        <path d="M170 84 C170 84 160 98 160 105 a10 10 0 0 0 20 0 C180 98 170 84 170 84 Z" fill="#38BDF8" />
        <ellipse cx="166" cy="104" rx="2.5" ry="4" fill="#E0F2FE" />
      </g>

      {/* 5-minute gap timer */}
      <g transform="translate(320 96)">
        <rect x="-7" y="-48" width="14" height="10" rx="3" fill="#0F766E" />
        <circle r="40" fill="#FFFFFF" stroke="#0F766E" strokeWidth="5" />
        <path d="M0 0 V-32 A32 32 0 0 1 16 -27.7 Z" fill="#5EEAD4" />
        <text x="0" y="10" textAnchor="middle" fontSize="28" fontWeight="800" fill="#0F172A" fontFamily="ui-monospace, monospace">5</text>
        <text x="0" y="27" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F766E" fontFamily="system-ui, sans-serif">min</text>
      </g>

      {/* Protective eye shield */}
      <g transform="translate(320 210)">
        <ellipse rx="44" ry="32" fill="#E2E8F0" stroke="#64748B" strokeWidth="4" />
        <ellipse rx="34" ry="23" fill="none" stroke="#94A3B8" strokeWidth="2" />
        {[-20, -7, 7, 20].map((x) =>
          [-9, 3].map((y) => (
            <circle key={`${x}-${y}`} cx={x + (y > 0 ? 6 : 0)} cy={y} r="3" fill="#94A3B8" />
          )),
        )}
        <path d="M-44 -4 Q-62 -14 -70 -2 M44 -4 Q62 -14 70 -2" stroke="#F59E0B" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>

      <g fill="#14B8A6" className="mb-twinkle">
        <path d="M262 160 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" />
      </g>
    </svg>
  );
}

/** Wound care: bandage on the arm, inside-out cleaning spiral, saline, swab, no soaking. */
export function WoundCareScene({ title }: SceneProps) {
  const bg = useSvgId('wd-bg');

  return (
    <svg
      viewBox="0 0 400 300"
      role="img"
      aria-label={title}
      className="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{title}</title>
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF1F2" />
          <stop offset="100%" stopColor="#FCE7F3" />
        </linearGradient>
      </defs>

      <rect width="400" height="300" fill={`url(#${bg})`} />
      <circle cx="360" cy="36" r="46" fill="#FBCFE8" opacity="0.6" />
      <circle cx="30" cy="40" r="36" fill="#FECDD3" opacity="0.6" />
      <path d="M0 258 Q100 238 200 256 T400 248 V300 H0 Z" fill="#FFE4E6" />

      {/* Forearm */}
      <rect x="-20" y="168" width="290" height="72" rx="36" fill="#FDBA74" />
      <path d="M30 186 Q60 180 80 186" stroke="#FB923C" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6" />

      {/* Bandage */}
      <g transform="translate(92 176)">
        <rect x="0" y="0" width="112" height="56" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />
        <rect x="30" y="8" width="52" height="40" rx="8" fill="#FEF3C7" stroke="#FCD34D" strokeWidth="2" />
        {[8, 18, 94, 104].map((x) => (
          <circle key={x} cx={x} cy="28" r="2" fill="#CBD5E1" />
        ))}
      </g>

      {/* Inside-out cleaning spiral */}
      <g transform="translate(148 104)">
        <path
          d="M0 0 a4 4 0 0 1 8 0 a8 8 0 0 1 -16 0 a12 12 0 0 1 24 0 a16 16 0 0 1 -32 0 a20 20 0 0 1 40 0"
          fill="none"
          stroke="#E11D48"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <polygon points="18,-2 30,-2 24,9" fill="#E11D48" />
      </g>

      {/* Cotton swab */}
      <g transform="translate(212 66) rotate(40)">
        <rect x="-2.5" y="0" width="5" height="86" rx="2.5" fill="#E2E8F0" />
        <ellipse cx="0" cy="0" rx="8" ry="13" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
      </g>

      {/* Saline bottle */}
      <g transform="translate(284 42)">
        <rect x="18" y="0" width="24" height="16" rx="4" fill="#0284C7" />
        <rect x="0" y="14" width="60" height="100" rx="14" fill="#E0F2FE" stroke="#0284C7" strokeWidth="4" />
        <rect x="4" y="54" width="52" height="56" rx="10" fill="#7DD3FC" opacity="0.8" />
        <rect x="10" y="30" width="40" height="18" rx="4" fill="#FFFFFF" />
        <text x="30" y="43" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0369A1" fontFamily="ui-monospace, monospace">0.9%</text>
      </g>

      {/* No soaking sign */}
      <g transform="translate(330 214)">
        <circle r="32" fill="#FFFFFF" stroke="#DC2626" strokeWidth="6" />
        <path d="M-8 -14 C-8 -14 -16 -3 -16 3 a8 8 0 0 0 16 0 C0 -3 -8 -14 -8 -14 Z" fill="#38BDF8" />
        <path d="M10 -4 C10 -4 4 4 4 8 a6 6 0 0 0 12 0 C16 4 10 -4 10 -4 Z" fill="#38BDF8" />
        <line x1="-22" y1="-22" x2="22" y2="22" stroke="#DC2626" strokeWidth="6" strokeLinecap="round" />
      </g>

      <g fill="#F43F5E" className="mb-twinkle">
        <path d="M76 128 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" />
      </g>
    </svg>
  );
}

/** Medication guide: weekly pill organizer, clock with morning/evening, water, check mark. */
export function MedicationGuideScene({ title }: SceneProps) {
  const bg = useSvgId('md-bg');
  const pillColors = ['#F472B6', '#FBBF24', '#34D399', '#60A5FA', '#F472B6', '#FBBF24', '#34D399'];

  return (
    <svg
      viewBox="0 0 400 300"
      role="img"
      aria-label={title}
      className="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{title}</title>
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5F3FF" />
          <stop offset="100%" stopColor="#EDE9FE" />
        </linearGradient>
      </defs>

      <rect width="400" height="300" fill={`url(#${bg})`} />
      <circle cx="370" cy="40" r="50" fill="#DDD6FE" opacity="0.7" />
      <circle cx="20" cy="270" r="50" fill="#E9D5FF" opacity="0.6" />
      <path d="M0 260 Q110 242 210 258 T400 250 V300 H0 Z" fill="#EDE9FE" />

      {/* Clock */}
      <g transform="translate(104 88)">
        <circle r="50" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="6" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return (
            <line
              key={i}
              x1={Math.sin(a) * 38}
              y1={-Math.cos(a) * 38}
              x2={Math.sin(a) * 43}
              y2={-Math.cos(a) * 43}
              stroke="#A78BFA"
              strokeWidth={i % 3 === 0 ? 4 : 2}
              strokeLinecap="round"
            />
          );
        })}
        <line x1="0" y1="0" x2="-22" y2="12" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
        <line x1="0" y1="0" x2="0" y2="-32" stroke="#7C3AED" strokeWidth="4" strokeLinecap="round" />
        <circle r="5" fill="#0F172A" />
      </g>

      {/* Sun & moon */}
      <g transform="translate(196 58)">
        <circle r="14" fill="#FBBF24" />
        <path d="M0 -22 V-18 M0 18 V22 M-22 0 H-18 M18 0 H22 M-15.5 -15.5 L-12.7 -12.7 M12.7 12.7 L15.5 15.5 M-15.5 15.5 L-12.7 12.7 M12.7 -12.7 L15.5 -15.5" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g transform="translate(204 112)">
        <path d="M6 -14 A15 15 0 1 0 9 14 A11 11 0 1 1 6 -14 Z" fill="#6366F1" />
      </g>

      {/* Weekly pill organizer */}
      <g transform="translate(28 168)">
        <rect x="0" y="0" width="236" height="76" rx="16" fill="#7C3AED" />
        {pillColors.map((color, i) => (
          <g key={i} transform={`translate(${10 + i * 31.5} 10)`}>
            <rect width="27" height="56" rx="7" fill="#EDE9FE" />
            <circle cx="13.5" cy="12" r="3" fill="#C4B5FD" />
            <rect x="5" y="26" width="17" height="10" rx="5" fill={color} />
            <circle cx="13.5" cy="46" r="5" fill="#FFFFFF" stroke="#DDD6FE" strokeWidth="1.5" />
          </g>
        ))}
      </g>

      {/* Water glass */}
      <g transform="translate(284 128)">
        <path d="M0 0 H56 L50 104 Q49 112 41 112 H15 Q7 112 6 104 Z" fill="#FFFFFF" opacity="0.9" stroke="#C4B5FD" strokeWidth="3" />
        <path d="M3 40 H53 L50 104 Q49 110 41 110 H15 Q7 110 6 104 Z" fill="#7DD3FC" opacity="0.85" />
        <circle cx="20" cy="70" r="3" fill="#E0F2FE" />
        <circle cx="36" cy="88" r="2" fill="#E0F2FE" />
      </g>

      {/* Check badge */}
      <g transform="translate(346 96)">
        <g className="mb-pulse">
          <circle r="24" fill="#22C55E" />
          <path d="M-10 0 L-3 8 L11 -8" stroke="#FFFFFF" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}

/** Pediatric fever: child with fever, thermometer at 38, fluids, 4–6 hour dosing gap. */
export function FeverPedsScene({ title }: SceneProps) {
  const bg = useSvgId('fv-bg');

  return (
    <svg
      viewBox="0 0 400 300"
      role="img"
      aria-label={title}
      className="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{title}</title>
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F0FDF4" />
          <stop offset="100%" stopColor="#DCFCE7" />
        </linearGradient>
      </defs>

      <rect width="400" height="300" fill={`url(#${bg})`} />
      <circle cx="40" cy="46" r="44" fill="#BBF7D0" opacity="0.6" />
      <circle cx="372" cy="264" r="54" fill="#A7F3D0" opacity="0.6" />
      <path d="M0 258 Q100 238 200 256 T400 248 V300 H0 Z" fill="#D1FAE5" />

      {/* Heat waves */}
      <g className="mb-twinkle" stroke="#F87171" strokeWidth="4" fill="none" strokeLinecap="round">
        <path d="M96 62 q6 -8 0 -16 q-6 -8 0 -16" />
        <path d="M124 54 q6 -8 0 -16 q-6 -8 0 -16" />
        <path d="M152 62 q6 -8 0 -16 q-6 -8 0 -16" />
      </g>

      {/* Child */}
      <g transform="translate(124 156)">
        <path d="M-58 104 Q-58 62 0 62 Q58 62 58 104 Z" fill="#60A5FA" />
        <circle r="62" fill="#FED7AA" />
        <path d="M-60 -10 Q-58 -66 0 -66 Q58 -66 60 -10 Q40 -40 0 -42 Q-40 -40 -60 -10 Z" fill="#92400E" />
        {/* cool towel */}
        <rect x="-36" y="-40" width="72" height="20" rx="8" fill="#BAE6FD" stroke="#38BDF8" strokeWidth="2" />
        <path d="M-30 6 Q-20 -2 -10 6 M10 6 Q20 -2 30 6" stroke="#7C2D12" strokeWidth="4" fill="none" strokeLinecap="round" />
        <circle cx="-34" cy="22" r="10" fill="#FCA5A5" opacity="0.8" />
        <circle cx="34" cy="22" r="10" fill="#FCA5A5" opacity="0.8" />
        <path d="M-8 32 Q0 38 8 32" stroke="#7C2D12" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>

      {/* Thermometer */}
      <g transform="translate(232 54) rotate(18)">
        <rect x="0" y="0" width="34" height="120" rx="17" fill="#FFFFFF" stroke="#0F766E" strokeWidth="4" />
        <rect x="6" y="14" width="22" height="34" rx="5" fill="#0F172A" />
        <text x="17" y="38" textAnchor="middle" fontSize="15" fontWeight="800" fill="#F87171" fontFamily="ui-monospace, monospace">38</text>
        <circle cx="17" cy="66" r="6" fill="#14B8A6" />
        <rect x="13" y="118" width="8" height="18" rx="4" fill="#94A3B8" />
      </g>

      {/* Cup of water */}
      <g transform="translate(266 176)">
        <path d="M0 0 H50 L45 62 Q44 70 36 70 H14 Q6 70 5 62 Z" fill="#FFFFFF" opacity="0.9" stroke="#86EFAC" strokeWidth="3" />
        <path d="M3 22 H47 L45 62 Q44 68 36 68 H14 Q6 68 5 62 Z" fill="#7DD3FC" />
        <g className="mb-float">
          <path d="M62 -6 C62 -6 54 6 54 12 a8 8 0 0 0 16 0 C70 6 62 -6 62 -6 Z" fill="#38BDF8" />
        </g>
      </g>

      {/* 4–6 hour gap */}
      <g transform="translate(340 82)">
        <circle r="40" fill="#FFFFFF" stroke="#16A34A" strokeWidth="5" />
        <path d="M0 0 V-32 A32 32 0 0 1 27.7 16 Z" fill="#86EFAC" opacity="0.8" />
        <text x="0" y="8" textAnchor="middle" fontSize="20" fontWeight="800" fill="#0F172A" fontFamily="ui-monospace, monospace">4–6</text>
        <text x="0" y="26" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16A34A" fontFamily="system-ui, sans-serif">h</text>
      </g>
    </svg>
  );
}

/** Pre-op preparation: nothing by mouth, 6–8 hour fasting clock, pre-op checklist, call bell. */
export function SurgeryPrepScene({ title }: SceneProps) {
  const bg = useSvgId('sp-bg');

  return (
    <svg
      viewBox="0 0 400 300"
      role="img"
      aria-label={title}
      className="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{title}</title>
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDF4FF" />
          <stop offset="100%" stopColor="#FAE8FF" />
        </linearGradient>
      </defs>

      <rect width="400" height="300" fill={`url(#${bg})`} />
      <circle cx="40" cy="40" r="42" fill="#F5D0FE" opacity="0.6" />
      <circle cx="366" cy="268" r="54" fill="#F0ABFC" opacity="0.35" />
      <path d="M0 258 Q100 238 200 256 T400 248 V300 H0 Z" fill="#FAE8FF" />

      {/* Nothing by mouth: cup + fork, crossed out */}
      <g transform="translate(110 168)">
        <circle r="70" fill="#FFFFFF" />
        <g transform="translate(-34 -30)">
          <path d="M0 0 H34 L30 58 Q29 64 23 64 H11 Q5 64 4 58 Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" />
          <path d="M2 24 H32 L30 58 Q29 62 23 62 H11 Q5 62 4 58 Z" fill="#7DD3FC" />
        </g>
        <g transform="translate(18 -34)" stroke="#64748B" strokeWidth="4" strokeLinecap="round" fill="none">
          <path d="M0 0 V20 M8 0 V20 M16 0 V20 M0 20 Q8 30 16 20" />
          <line x1="8" y1="26" x2="8" y2="68" />
        </g>
        <circle r="70" fill="none" stroke="#DC2626" strokeWidth="9" />
        <line x1="-49" y1="-49" x2="49" y2="49" stroke="#DC2626" strokeWidth="9" strokeLinecap="round" />
      </g>

      {/* Fasting clock */}
      <g transform="translate(232 84)">
        <rect x="-7" y="-50" width="14" height="10" rx="3" fill="#A21CAF" />
        <circle r="42" fill="#FFFFFF" stroke="#A21CAF" strokeWidth="5" />
        <path d="M0 0 V-34 A34 34 0 1 1 -29.4 17 Z" fill="#F5D0FE" />
        <text x="0" y="8" textAnchor="middle" fontSize="20" fontWeight="800" fill="#0F172A" fontFamily="ui-monospace, monospace">6–8</text>
        <text x="0" y="26" textAnchor="middle" fontSize="12" fontWeight="700" fill="#A21CAF" fontFamily="system-ui, sans-serif">h</text>
      </g>

      {/* Pre-op checklist */}
      <g transform="translate(296 132)">
        <rect x="0" y="0" width="86" height="112" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
        <rect x="26" y="-10" width="34" height="18" rx="5" fill="#A21CAF" />
        {[24, 54, 84].map((y) => (
          <g key={y} transform={`translate(12 ${y})`}>
            <rect width="16" height="16" rx="4" fill="#DCFCE7" stroke="#22C55E" strokeWidth="2" />
            <path d="M3.5 8 L7 11.5 L13 4.5" stroke="#16A34A" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="24" y="4" width="38" height="8" rx="4" fill="#E2E8F0" />
          </g>
        ))}
      </g>

      {/* Call bell */}
      <g transform="translate(232 214)">
        <g className="mb-pulse">
          <path d="M-20 10 Q-20 -18 0 -18 Q20 -18 20 10 Z" fill="#FBBF24" />
          <rect x="-26" y="10" width="52" height="8" rx="4" fill="#F59E0B" />
          <circle cx="0" cy="-22" r="5" fill="#F59E0B" />
        </g>
        <path d="M-34 -16 q-6 8 0 16 M34 -16 q6 8 0 16" stroke="#F59E0B" strokeWidth="3" fill="none" strokeLinecap="round" className="mb-twinkle" />
      </g>
    </svg>
  );
}
