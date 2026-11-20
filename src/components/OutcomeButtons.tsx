import type { Outcome } from '../types.ts';

interface Props {
  value?: Outcome;
  onPick: (o: Outcome) => void;
}

export default function OutcomeButtons({ value, onPick }: Props) {
  const base = 'flex min-h-16 flex-1 items-center justify-center gap-2 rounded-2xl border-2 text-lg font-bold';
  return (
    <div role="radiogroup" aria-label="Outcome" className="flex gap-3">
      <button
        type="button"
        role="radio"
        aria-checked={value === 'Goal'}
        onClick={() => onPick('Goal')}
        className={`${base} border-goal-edge bg-goal ${value && value !== 'Goal' ? 'opacity-40' : ''}`}
      >
        Goal
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={value === 'Saved'}
        onClick={() => onPick('Saved')}
        className={`${base} border-ink bg-white ${value && value !== 'Saved' ? 'opacity-40' : ''}`}
      >
        Saved
      </button>
    </div>
  );
}
