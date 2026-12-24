import type { Criterion } from '../data/types';

const ROWS = 10;
const CELL = 38;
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

interface ScoreGridProps {
  criteria: Criterion[];
  /** Leaves out the numbers under the squares, for small sizes. */
  compact?: boolean;
}

/** One square is one point. Each criterion is a block of `max` squares filled from the bottom; unknown points are outlined. */
export function ScoreGrid({ criteria, compact = false }: ScoreGridProps) {
  let left = 0;
  const groups = criteria.map((criterion) => {
    const columns = Math.ceil(criterion.max / ROWS);
    const group = { ...criterion, columns, x: left, width: columns * STEP - (STEP - CELL) };
    left += group.width + GROUP_GAP;
    return group;
  });
  const summary = criteria.map(({ label, points, max }) => `${label} ${points === null ? 'not known' : `${points} of ${max}`}`).join(', ');

  return (
    <svg viewBox={`0 0 ${left - GROUP_GAP} ${compact ? 434 : 480}`} role="img" aria-label={`Points by criterion: ${summary}`}>
      {groups.map(({ label, points, max, columns, x, width }) => (
        <g key={label}>
          {Array.from({ length: max }, (_, index) => {
            const cellX = x + (index % columns) * STEP;
            const cellY = (ROWS - 1 - Math.floor(index / columns)) * STEP;
            if (points === null) {
              return <rect key={index} x={cellX + 2} y={cellY + 2} width={CELL - 4} height={CELL - 4} fill="none" stroke="var(--control-line)" strokeWidth="3" strokeDasharray="8 6" />;
            }
            const filled = CELL * Math.min(1, Math.max(0, points - index));
            return (
              <g key={index}>
                <rect x={cellX} y={cellY} width={CELL} height={CELL} fill="var(--cell-empty)" />
                {filled > 0 && <rect x={cellX} y={cellY + CELL - filled} width={CELL} height={filled} fill="var(--primary)" />}
              </g>
            );
          })}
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
