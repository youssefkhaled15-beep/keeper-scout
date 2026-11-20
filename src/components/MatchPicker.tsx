import { useMemo, useState } from 'react';
import { formatShortDate, todayISO } from '../lib/date.ts';
import { useStore } from '../store/useStore.ts';
import { btnPrimary, input } from './ui.ts';

interface Props {
  selectedId: string | null;
  onPick: (matchId: string) => void;
}

/** Choose an existing match or quick-create one (name + date). */
export default function MatchPicker({ selectedId, onPick }: Props) {
  const matches = useStore((s) => s.matches);
  const addMatch = useStore((s) => s.addMatch);
  const [name, setName] = useState('');
  const [date, setDate] = useState(todayISO());
  const sorted = useMemo(
    () => [...matches].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt),
    [matches],
  );

  return (
    <div className="space-y-4">
      <p className="text-sm text-neutral-600">Which match are you watching? Shots are logged to it until you change it.</p>
      {sorted.length > 0 && (
        <ul className="max-h-60 space-y-2 overflow-y-auto">
          {sorted.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => onPick(m.id)}
                className={`flex min-h-12 w-full items-center justify-between rounded-xl border px-3 text-left ${
                  m.id === selectedId ? 'border-neutral-900 bg-goal/30' : 'border-neutral-300 bg-white'
                }`}
              >
                <span className="truncate font-medium">{m.name}</span>
                <span className="ml-2 shrink-0 text-xs text-neutral-500">{formatShortDate(m.date)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <form
        className="space-y-2 rounded-xl bg-neutral-50 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim() || !date) return;
          onPick(addMatch({ name, date }).id);
        }}
      >
        <div className="text-sm font-semibold">New match</div>
        <input className={input} placeholder="e.g. Al Ahly vs Zamalek" aria-label="Match name" value={name} onChange={(e) => setName(e.target.value)} />
        <div className="flex gap-2">
          <input type="date" className={input} aria-label="Match date" value={date} onChange={(e) => setDate(e.target.value)} />
          <button type="submit" className={btnPrimary} disabled={!name.trim() || !date}>Create</button>
        </div>
      </form>
    </div>
  );
}
