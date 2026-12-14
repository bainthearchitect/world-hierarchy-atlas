import { TIER_ORDER, TIER_BY_ID } from '@/data/tiers';
import { pyramidBands, pointsAttr } from '@/lib/pyramid';

export const PYR = { W: 260, H: 280, labelX: 290, total: 520 } as const;

/** Non-interactive version of the atlas's stepped pyramid (home page, print). Original geometry. */
export function StaticPyramid({ light = false }: { light?: boolean }) {
  const bands = pyramidBands(TIER_ORDER, PYR.W, PYR.H, 8);
  const ink = light ? '#2a241c' : 'var(--text)';
  const sub = light ? '#54493a' : 'var(--muted)';
  return (
    <svg
      viewBox={`-4 -4 ${PYR.total + 8} ${PYR.H + 8}`}
      role="img"
      aria-label="Diagram: the five tiers named by the source map, from Bronze (General Population) at the base to Aether (Angelic Realm) at the apex."
      className="w-full"
    >
      {bands.map((b) => {
        const t = TIER_BY_ID[b.tier];
        const edgeX = PYR.W / 2 + (b.halfTop + b.halfBottom) / 2;
        return (
          <g key={b.tier}>
            <polygon points={pointsAttr(b.points)} fill={`var(--tier-${b.tier})`} fillOpacity={light ? 0.15 : 0.18} stroke={`var(--tier-${b.tier})`} strokeWidth={1.5} />
            <line x1={edgeX + 6} y1={b.centerY} x2={PYR.labelX - 8} y2={b.centerY} stroke={sub} strokeWidth={0.75} strokeDasharray="1 4" />
            <text x={PYR.labelX} y={b.centerY - 3} fontSize={16} fill={ink} fontFamily="var(--font-display), Georgia, serif" fontWeight={600}>
              {t.name}
            </text>
            <text x={PYR.labelX} y={b.centerY + 13} fontSize={11} fill={sub} fontFamily="var(--font-sans), sans-serif">
              {t.subtitle}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
