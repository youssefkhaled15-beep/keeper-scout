import { useState } from 'react';
import { PencilIcon, TrashIcon } from '../../components/icons.tsx';
import { btnPrimary, input } from '../../components/ui.ts';
import { useStore } from '../../store/useStore.ts';

interface Props {
  name: string;
  first: boolean;
  last: boolean;
}

const arrow = 'flex size-11 items-center justify-center rounded-full text-neutral-500 disabled:text-neutral-200';

export default function SituationRow({ name, first, last }: Props) {
  const shots = useStore((s) => s.shots.filter((x) => x.situation === name).length);
  const notes = useStore((s) => s.players.filter((p) => p.situationNotes?.[name] !== undefined).length);
  const { renameSituation, deleteSituation, moveSituation } = useStore.getState();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);
  const [error, setError] = useState<string | null>(null);
  const inUse = shots > 0 || notes > 0;

  if (editing) {
    return (
      <li className="space-y-1 p-2">
        <div className="flex gap-2">
          <input className={input} aria-label="Situation name" value={draft} maxLength={30} autoFocus onChange={(e) => setDraft(e.target.value)} />
          <button
            type="button"
            className={btnPrimary}
            onClick={() => {
              const err = renameSituation(name, draft);
              setError(err);
              if (!err) setEditing(false);
            }}
          >
            Save
          </button>
        </div>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      </li>
    );
  }

  return (
    <li className="flex min-h-14 items-center gap-1 pr-1 pl-4">
      <div className="min-w-0 flex-1">
        <div className="font-medium break-words">{name}</div>
        <div className="text-xs text-neutral-500">
          {shots} shots{notes > 0 && ` · ${notes} notes`}
        </div>
      </div>
      <button type="button" aria-label={`Move ${name} up`} disabled={first} onClick={() => moveSituation(name, -1)} className={arrow}>↑</button>
      <button type="button" aria-label={`Move ${name} down`} disabled={last} onClick={() => moveSituation(name, 1)} className={arrow}>↓</button>
      <button
        type="button"
        aria-label={`Rename ${name}`}
        className="flex size-11 items-center justify-center rounded-full text-neutral-600 hover:bg-neutral-100"
        onClick={() => {
          setDraft(name);
          setError(null);
          setEditing(true);
        }}
      >
        <PencilIcon width={18} height={18} />
      </button>
      <button
        type="button"
        aria-label={inUse ? `Cannot delete ${name}: it is in use` : `Delete ${name}`}
        title={inUse ? 'In use — cannot delete' : 'Delete'}
        disabled={inUse}
        onClick={() => deleteSituation(name)}
        className="flex size-11 items-center justify-center rounded-full text-red-600 disabled:text-neutral-300"
      >
        <TrashIcon width={20} height={20} />
      </button>
    </li>
  );
}
