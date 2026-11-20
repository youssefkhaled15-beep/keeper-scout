import type { Outcome } from '../types.ts';

interface Props {
  value?: Outcome;
  onPick: (o: Outcome) => void;
  /** When set, buttons read "Goal ×N" and are disabled at 0. */
  count?: number;
}

export default function OutcomeButtons({ value, onPick, count }: Props) {
  const suffix = count !== undefined && count > 1 ? ` ×${count}` : '';
  const disabled = count === 0;
  const base =
    'flex min-h-16 flex-1 items-center justify-center gap-2 rounded-2xl border-2 text-lg font-bold disabled:cursor-not-allowed disabled:opacity-30';
  return (
    <div role="radiogroup" aria-label="Outcome" className="flex gap-3">
      <button
        type="button"
        role="radio"
        aria-checked={value === 'Goal'}
        disabled={disabled}
        onClick={() => onPick('Goal')}
        className={`${base} border-goal-edge bg-goal ${value && value !== 'Goal' ? 'opacity-40' : ''}`}
      >
        Goal{suffix}
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={value === 'Saved'}
        disabled={disabled}
        onClick={() => onPick('Saved')}
        className={`${base} border-ink bg-white ${value && value !== 'Saved' ? 'opacity-40' : ''}`}
      >
        Saved{suffix}
      </button>
    </div>
  );
}
