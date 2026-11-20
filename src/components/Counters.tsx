import type { Counts } from '../lib/stats.ts';

interface Props {
  counts: Counts;
  compact?: boolean;
}

function Pill({ n, label, badge, compact }: { n: number; label: string; badge: string; compact: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      <span
        className={`flex items-center justify-center rounded-full font-bold tabular-nums ${badge} ${
          compact ? 'h-6 min-w-6 px-1 text-xs' : 'h-9 min-w-9 px-1.5 text-sm'
        }`}
      >
        {n}
      </span>
      <span className={compact ? 'text-xs' : 'text-sm'}>{label}</span>
    </div>
  );
}

/** Three counters under the chart: shots · goals · saves. */
export default function Counters({ counts, compact = false }: Props) {
  return (
    <div className={`flex flex-wrap items-center justify-center ${compact ? 'gap-3' : 'gap-5'}`}>
      <Pill n={counts.total} label="shots" badge="border border-neutral-300 bg-white" compact={compact} />
      <Pill n={counts.goals} label="goals" badge="bg-goal text-neutral-900" compact={compact} />
      <Pill n={counts.saves} label="saves" badge="border-[1.5px] border-ink bg-white" compact={compact} />
    </div>
  );
}
