import type { Shot } from '../types.ts';
import { useStore } from '../store/useStore.ts';
import type { SituationFilter } from '../lib/stats.ts';

interface Props {
  value: SituationFilter;
  onChange: (v: SituationFilter) => void;
  /** Unfiltered shots, used for per-chip counts. */
  shots: readonly Shot[];
}

export default function SituationChips({ value, onChange, shots }: Props) {
  const situations = useStore((s) => s.situations);
  const options: readonly SituationFilter[] = ['All', ...situations];
  return (
    <div role="radiogroup" aria-label="Filter by situation" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
      {options.map((opt) => {
        const n = opt === 'All' ? shots.length : shots.filter((s) => s.situation === opt).length;
        const active = opt === value;
        return (
          <button
            key={opt}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt)}
            className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap ${
              active ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-300 bg-white text-neutral-700'
            } ${n === 0 && !active ? 'opacity-50' : ''}`}
          >
            {opt}
            <span className={`text-xs tabular-nums ${active ? 'text-neutral-300' : 'text-neutral-400'}`}>{n}</span>
          </button>
        );
      })}
    </div>
  );
}
