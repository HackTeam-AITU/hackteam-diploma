import type { CSSProperties } from 'react';

import type { Criterion } from '../data/types';
import styles from './ScoreGrid.module.css';
import { useSeen } from './useSeen';

const ROWS = 10;
const CELL = 38;
const RADIUS = 11;
const STEP = 44;
const GROUP_GAP = 20;

/** Points that are known and the most that could be known: missing data is left out, not counted as zero. */
export function scoreOf(criteria: Criterion[]) {
  const known = criteria.filter(({ points }) => points !== null);
  return {
    score: Math.round(known.reduce((sum, { points }) => sum + points!, 0)),
    outOf: known.reduce((sum, { max }) => sum + max, 0),
  };
}

/** Squares go from left to right, and rows from the bottom up. */
const cellAt = (index: number, left: number, columns: number) => ({ x: left + (index % columns) * STEP, y: (ROWS - 1 - Math.floor(index / columns)) * STEP });

interface ScoreGridProps {
  criteria: Criterion[];
  /** Leaves out the numbers under the squares, for small sizes. */
  compact?: boolean;
}

/** One square is one point. Each criterion is a block of `max` squares filled from the bottom; unknown points are outlined. */
export function ScoreGrid({ criteria, compact = false }: ScoreGridProps) {
  const { ref, seen } = useSeen<SVGSVGElement>();
  let left = 0;
  const groups = criteria.map((criterion) => {
    const columns = Math.ceil(criterion.max / ROWS);
    const group = { ...criterion, columns, x: left, width: columns * STEP - (STEP - CELL) };
    left += group.width + GROUP_GAP;
    return group;
  });
  const summary = criteria.map(({ label, points, max }) => `${label} ${points === null ? 'not known' : `${points} of ${max}`}`).join(', ');

  return (
    <svg ref={ref} className={seen ? styles.seen : undefined} viewBox={`0 0 ${left - GROUP_GAP} ${compact ? 434 : 480}`} role="img" aria-label={`Points by criterion: ${summary}`}>
      {groups.map(({ label, points, max, columns, x, width }) => (
        <g key={label}>
          {Array.from({ length: max }, (_, index) => {
            const cell = cellAt(index, x, columns);
            return points === null ? (
              <rect key={index} x={cell.x + 2} y={cell.y + 2} width={CELL - 4} height={CELL - 4} rx={RADIUS - 2} fill="none" stroke="var(--control-line)" strokeWidth="3" strokeDasharray="8 6" />
            ) : (
              <rect key={index} {...cell} width={CELL} height={CELL} rx={RADIUS} fill="var(--cell-empty)" />
            );
          })}
          {points !== null && points > 0 && (
            <g className={styles.points} style={{ '--rows': Math.ceil(points / columns) } as CSSProperties} fill="var(--primary)">
              {Array.from({ length: Math.ceil(points) }, (_, index) => {
                // Half a point fills the lower half of its square.
                const missing = Math.max(0, index + 1 - points);
                return <rect key={index} {...cellAt(index, x, columns)} width={CELL} height={CELL} rx={RADIUS} style={missing > 0 ? { clipPath: `inset(${missing * 100}% 0 0)` } : undefined} />;
              })}
            </g>
          )}
          {!compact && (
            <text x={x + width / 2} y="472" textAnchor="middle" fontSize="26" fontWeight="600" fill="var(--ink)">
              {points ?? '?'}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
