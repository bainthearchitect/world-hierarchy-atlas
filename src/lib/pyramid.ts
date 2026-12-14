import type { TierId } from './types';

export interface PyramidBand {
  tier: TierId;
  index: number; // 0 = base
  points: [number, number][];
  yTop: number;
  yBottom: number;
  halfTop: number;
  halfBottom: number;
  centerY: number;
}

/**
 * Geometry for the atlas's own stepped-pyramid diagram: five stacked trapezoids separated by gaps.
 * It is a generic geometric figure drawn from scratch; it does not trace or reproduce the source poster.
 */
export function pyramidBands(tiers: TierId[], width: number, height: number, gap = 10, apexRatio = 0.1): PyramidBand[] {
  const n = tiers.length;
  const bandH = (height - gap * (n - 1)) / n;
  const halfAt = (y: number) => {
    const t = y / height; // 0 at top, 1 at bottom
    return (width / 2) * (apexRatio + (1 - apexRatio) * t);
  };
  return tiers.map((tier, index) => {
    const yBottom = height - index * (bandH + gap);
    const yTop = yBottom - bandH;
    const halfTop = halfAt(yTop);
    const halfBottom = halfAt(yBottom);
    const cx = width / 2;
    return {
      tier,
      index,
      yTop,
      yBottom,
      halfTop,
      halfBottom,
      centerY: (yTop + yBottom) / 2,
      points: [
        [cx - halfTop, yTop],
        [cx + halfTop, yTop],
        [cx + halfBottom, yBottom],
        [cx - halfBottom, yBottom],
      ],
    };
  });
}

export function pointsAttr(points: [number, number][]): string {
  return points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}
