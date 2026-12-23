export type Mood = 'hungry' | 'chew' | 'happy' | 'sleep' | 'star' | 'idle';

const INK = '#4A2A17';
const line = { fill: 'none', stroke: INK, 'stroke-width': 3.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } as const;

function Eyes({ mood }: { mood: Mood }) {
  if (mood === 'sleep') return <path d="M39 56q6 6 12 0M69 56q6 6 12 0" {...line} />;
  if (mood === 'happy') return <path d="M39 57q6-10 12 0M69 57q6-10 12 0" {...line} />;
  if (mood === 'star') {
    return (
      <>
        {[45, 75].map((x) => (
          <path key={x} transform={`translate(${x} 54)`} d="M0-9l2.6 6 6.4.6-4.8 4.3 1.4 6.3L0 5l-5.6 3.2 1.4-6.3L-9-2.4l6.4-.6z"
            fill="#FFD95A" stroke={INK} stroke-width="2.2" stroke-linejoin="round" />
        ))}
      </>
    );
  }
  return (
    <g class="h-eyes">
      {[45, 75].map((x) => (
        <g key={x}><circle cx={x} cy="55" r="5.6" fill={INK} /><circle cx={x + 1.9} cy="53" r="1.9" fill="#fff" /></g>
      ))}
    </g>
  );
}

function Mouth({ mood }: { mood: Mood }) {
  if (mood === 'hungry') return <path d="M55 76q5-5 10 0" {...line} />;
  if (mood === 'sleep') return <circle cx="60" cy="75" r="3" fill={INK} />;
  return (
    <>
      <path d="M53 72q3.5 5 7 0q3.5 5 7 0" {...line} />
      {mood !== 'chew' && <rect x="57" y="75" width="6" height="6" rx="1.5" fill="#fff" stroke={INK} stroke-width="1.8" />}
    </>
  );
}

/** Chomik. `cheeks` from 0 (empty) to 1 (stuffed) is the progress of the shopping. */
export function Hamster({ mood = 'idle', cheeks = 0.3, size = 104 }: { mood?: Mood; cheeks?: number; size?: number }) {
  const cheek = (side: -1 | 1) => (
    // scaled, not redrawn, so CSS can animate the growing
    <g class="h-cheek" style={{ transform: `translate(${60 + side * (23 + cheeks * 9)}px, 74px) scale(${(11 + cheeks * 13) / 24}, ${(10 + cheeks * 10) / 20})` }}>
      <ellipse rx="24" ry="20" fill="#FFF1DC" stroke="#E2B27C" stroke-width="2.5" />
      <ellipse rx="8" ry="6" fill="#FF9E93" opacity=".75" />
    </g>
  );
  return (
    <svg class={'hamster h-' + mood} width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <ellipse cx="60" cy="113" rx="34" ry="4" opacity=".12" />
      <g class="h-body">
        <circle cx="31" cy="25" r="13" fill="#D98E4A" /><circle cx="89" cy="25" r="13" fill="#D98E4A" />
        <circle cx="31" cy="26" r="7" fill="#FFB9B0" /><circle cx="89" cy="26" r="7" fill="#FFB9B0" />
        <path d="M60 14c28 0 43 20 43 49s-15 48-43 48-43-19-43-48 15-49 43-49z" fill="#EBA761" />
        <path d="M51 15q9-2 18 0c-2 12-5 22-9 27-4-5-7-15-9-27z" fill="#D98E4A" />
        <ellipse cx="60" cy="92" rx="26" ry="19" fill="#FFF1DC" />
        {cheek(-1)}{cheek(1)}
        <ellipse cx="60" cy="73" rx="15" ry="11" fill="#FFF1DC" />
        <Eyes mood={mood} />
        <ellipse cx="60" cy="66" rx="4.5" ry="3.2" fill="#E8776C" />
        <Mouth mood={mood} />
        <ellipse cx="49" cy="98" rx="6" ry="5" fill="#EBA761" /><ellipse cx="71" cy="98" rx="6" ry="5" fill="#EBA761" />
      </g>
      {mood === 'sleep' && (
        <g class="h-z" font-weight="900" fill="currentColor"><text x="100" y="27" font-size="17">z</text><text x="110" y="14" font-size="12">z</text></g>
      )}
    </svg>
  );
}
