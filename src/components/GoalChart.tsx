import { memo, useMemo } from 'react';
import type { Shot } from '../types.ts';
import { DOT_R, GOAL, GROUND_Y, POST, VIEW, placeDots } from '../lib/chartGeometry.ts';
import { countShots } from '../lib/stats.ts';

interface Props {
  shots: readonly Shot[];
  size?: 'full' | 'mini';
  /** Prefix for the accessible summary, e.g. the player's name. */
  label?: string;
}

const FRAME = '#9ca3af';
const GRID = '#e5e7eb';
const GOAL_FILL = '#ffd400';
const GOAL_EDGE = '#d9b400';
const SAVE_EDGE = '#374151';

/** Pure SVG render of shots in a goal frame, camera view. */
function GoalChart({ shots, size = 'full', label }: Props) {
  const r = DOT_R[size];
  const dots = useMemo(() => placeDots(shots, r), [shots, r]);
  const c = countShots(shots);
  const summary = `${label ? `${label}: ` : ''}${c.total} shots, ${c.goals} goals, ${c.saves} saves. Camera view.`;
  const cw = GOAL.width / 3;
  const ch = GOAL.height / 3;

  return (
    <figure className="w-full">
      <svg viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} role="img" aria-label={summary} className="block h-auto w-full">
        {/* faint 3×3 orientation grid */}
        <g stroke={GRID} strokeWidth={1}>
          {[1, 2].map((i) => (
            <line key={`v${i}`} x1={GOAL.left + i * cw} y1={GOAL.top} x2={GOAL.left + i * cw} y2={GROUND_Y} />
          ))}
          {[1, 2].map((i) => (
            <line key={`h${i}`} x1={GOAL.left} y1={GOAL.top + i * ch} x2={GOAL.left + GOAL.width} y2={GOAL.top + i * ch} />
          ))}
        </g>
        {/* ground line */}
        <line x1={0} y1={GROUND_Y} x2={VIEW.width} y2={GROUND_Y} stroke={FRAME} strokeWidth={1.5} />
        {/* posts + crossbar */}
        <g fill={FRAME}>
          <rect x={GOAL.left - POST} y={GOAL.top - POST} width={POST} height={GOAL.height + POST} />
          <rect x={GOAL.left + GOAL.width} y={GOAL.top - POST} width={POST} height={GOAL.height + POST} />
          <rect x={GOAL.left - POST} y={GOAL.top - POST} width={GOAL.width + 2 * POST} height={POST} />
        </g>
        {dots.map((d) =>
          d.goal ? (
            <circle key={d.id} cx={d.x} cy={d.y} r={r} fill={GOAL_FILL} stroke={GOAL_EDGE} strokeWidth={1} />
          ) : (
            <circle key={d.id} cx={d.x} cy={d.y} r={r} fill="none" stroke={SAVE_EDGE} strokeWidth={1.5} />
          ),
        )}
      </svg>
      {size === 'full' && (
        <figcaption className="mt-1 text-center text-[11px] text-neutral-400">Camera view</figcaption>
      )}
    </figure>
  );
}

export default memo(GoalChart);
