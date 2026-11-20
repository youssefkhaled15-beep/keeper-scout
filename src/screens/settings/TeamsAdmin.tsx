import { useState } from 'react';
import PageHeader from '../../components/PageHeader.tsx';
import { btnPrimary, btnSecondary, card, input, page } from '../../components/ui.ts';
import { useStore } from '../../store/useStore.ts';
import type { Team } from '../../types.ts';

export default function TeamsAdmin() {
  const teams = useStore((s) => s.teams);
  const addTeam = useStore((s) => s.addTeam);
  const [name, setName] = useState('');
  const sorted = [...teams].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <PageHeader title="Teams" back hideGear />
      <div className={`${page} space-y-4`}>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            addTeam(name);
            setName('');
          }}
        >
          <input
            className={input}
            placeholder="New team name"
            aria-label="New team name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit" className={btnPrimary} disabled={!name.trim()}>
            Add
          </button>
        </form>
        <p className="text-xs text-neutral-500">Teams can be renamed but not deleted.</p>
        {sorted.length > 0 && (
          <ul className={`${card} divide-y divide-neutral-100`}>
            {sorted.map((t) => (
              <TeamRow key={t.id} team={t} />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function TeamRow({ team }: { team: Team }) {
  const renameTeam = useStore((s) => s.renameTeam);
  const playerCount = useStore((s) => s.players.filter((p) => p.teamId === team.id).length);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(team.name);

  if (editing) {
    return (
      <li className="flex gap-2 p-2">
        <input
          className={input}
          aria-label="Team name"
          value={draft}
          autoFocus
          onChange={(e) => setDraft(e.target.value)}
        />
        <button
          type="button"
          className={btnPrimary}
          disabled={!draft.trim()}
          onClick={() => {
            renameTeam(team.id, draft);
            setEditing(false);
          }}
        >
          Save
        </button>
      </li>
    );
  }
  return (
    <li className="flex min-h-14 items-center gap-2 px-4">
      <div className="flex-1">
        <div className="font-medium">{team.name}</div>
        <div className="text-xs text-neutral-500">{playerCount} players</div>
      </div>
      <button
        type="button"
        className={btnSecondary}
        onClick={() => {
          setDraft(team.name);
          setEditing(true);
        }}
      >
        Rename
      </button>
    </li>
  );
}
