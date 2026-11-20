import { useMemo, useState } from 'react';
import PageHeader from '../../components/PageHeader.tsx';
import { btnPrimary, card, input, page } from '../../components/ui.ts';
import { todayISO } from '../../lib/date.ts';
import { useStore } from '../../store/useStore.ts';
import MatchRow from './MatchRow.tsx';

export default function MatchesAdmin() {
  const matches = useStore((s) => s.matches);
  const addMatch = useStore((s) => s.addMatch);
  const [name, setName] = useState('');
  const [date, setDate] = useState(todayISO());
  const sorted = useMemo(
    () => [...matches].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt),
    [matches],
  );

  return (
    <>
      <PageHeader title="Matches" back hideGear />
      <div className={`${page} space-y-4`}>
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || !date) return;
            addMatch({ name, date });
            setName('');
          }}
        >
          <input
            className={input}
            placeholder="e.g. Al Ahly vs Zamalek"
            aria-label="Match name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div className="flex gap-2">
            <input type="date" className={input} aria-label="Match date" value={date} onChange={(e) => setDate(e.target.value)} />
            <button type="submit" className={btnPrimary} disabled={!name.trim() || !date}>
              Add
            </button>
          </div>
        </form>
        <p className="text-xs text-neutral-500">A match can only be deleted when it has no shots.</p>
        {sorted.length > 0 && (
          <ul className={`${card} divide-y divide-neutral-100`}>
            {sorted.map((m) => (
              <MatchRow key={m.id} match={m} />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
