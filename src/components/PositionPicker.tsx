import type { Position } from '../types.ts';
import { POSITIONS } from '../types.ts';

interface Props {
  value: Position[];
  onChange: (v: Position[]) => void;
}

/** Multi-select toggle buttons, kept in canonical order. */
export default function PositionPicker({ value, onChange }: Props) {
  const toggle = (p: Position) => {
    const next = value.includes(p) ? value.filter((x) => x !== p) : [...value, p];
    onChange(POSITIONS.filter((x) => next.includes(x)));
  };
  return (
    <div role="group" aria-label="Positions" className="grid grid-cols-6 gap-2">
      {POSITIONS.map((p) => {
        const on = value.includes(p);
        return (
          <button
            key={p}
            type="button"
            aria-pressed={on}
            onClick={() => toggle(p)}
            className={`min-h-11 rounded-xl border text-sm font-semibold ${
              on ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-300 bg-white text-neutral-700'
            }`}
          >
            {p}
          </button>
        );
      })}
    </div>
  );
}
