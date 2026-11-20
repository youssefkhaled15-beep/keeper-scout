import type { Situation } from '../types.ts';
import { SITUATIONS } from '../types.ts';

interface Props {
  value?: Situation;
  onPick: (s: Situation) => void;
}

export default function SituationGrid({ value, onPick }: Props) {
  return (
    <div role="radiogroup" aria-label="Situation" className="grid grid-cols-3 gap-2">
      {SITUATIONS.map((s) => {
        const on = s === value;
        return (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onPick(s)}
            className={`min-h-14 rounded-xl border px-1 text-sm font-semibold ${
              on ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-300 bg-white active:bg-neutral-100'
            }`}
          >
            {s}
          </button>
        );
      })}
    </div>
  );
}
