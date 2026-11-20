import { useState } from 'react';
import { TrashIcon } from '../../components/icons.tsx';
import { btnPrimary, btnSecondary, input } from '../../components/ui.ts';
import { formatShortDate } from '../../lib/date.ts';
import { useStore } from '../../store/useStore.ts';
import type { Match } from '../../types.ts';

export default function MatchRow({ match }: { match: Match }) {
  const shotCount = useStore((s) => s.shots.filter((x) => x.matchId === match.id).length);
  const isActive = useStore((s) => s.activeMatchId === match.id);
  const { updateMatch, deleteMatch, setActiveMatch } = useStore.getState();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(match.name);
  const [date, setDate] = useState(match.date);

  if (editing) {
    return (
      <li className="space-y-2 p-3">
        <input className={input} aria-label="Match name" value={name} onChange={(e) => setName(e.target.value)} />
        <div className="flex gap-2">
          <input type="date" className={input} aria-label="Match date" value={date} onChange={(e) => setDate(e.target.value)} />
          <button
            type="button"
            className={btnPrimary}
            disabled={!name.trim() || !date}
            onClick={() => {
              updateMatch(match.id, { name: name.trim(), date });
              setEditing(false);
            }}
          >
            Save
          </button>
        </div>
      </li>
    );
  }

  return (
    <li className="flex min-h-16 items-center gap-2 px-4 py-2">
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium">
          {match.name}
          {isActive && (
            <span className="ml-2 rounded-full bg-goal px-2 py-0.5 text-[10px] font-bold uppercase">Active</span>
          )}
        </div>
        <div className="text-xs text-neutral-500">
          {formatShortDate(match.date)} · {shotCount} shots
        </div>
      </div>
      {!isActive && (
        <button type="button" className={btnSecondary} onClick={() => setActiveMatch(match.id)}>
          Set active
        </button>
      )}
      <button
        type="button"
        className={btnSecondary}
        onClick={() => {
          setName(match.name);
          setDate(match.date);
          setEditing(true);
        }}
      >
        Edit
      </button>
      <button
        type="button"
        aria-label={shotCount > 0 ? `Cannot delete ${match.name}: it has shots` : `Delete ${match.name}`}
        title={shotCount > 0 ? 'Has shots — cannot delete' : 'Delete'}
        disabled={shotCount > 0}
        onClick={() => deleteMatch(match.id)}
        className="flex size-11 items-center justify-center rounded-full text-red-600 disabled:text-neutral-300"
      >
        <TrashIcon width={20} height={20} />
      </button>
    </li>
  );
}
