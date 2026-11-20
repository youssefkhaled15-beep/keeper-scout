import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import PageHeader from '../components/PageHeader.tsx';
import PlayerRow from '../components/PlayerRow.tsx';
import { SearchIcon } from '../components/icons.tsx';
import { btnPrimary, card, input, page } from '../components/ui.ts';
import { groupPlayersByTeam, matchesQuery } from '../lib/players.ts';
import { useStore } from '../store/useStore.ts';

export default function PlayersList() {
  const teams = useStore((s) => s.teams);
  const players = useStore((s) => s.players);
  const [query, setQuery] = useState('');

  const groups = useMemo(
    () =>
      groupPlayersByTeam(teams, players)
        .map((g) => ({ ...g, players: g.players.filter((p) => matchesQuery(p, g.team.name, query)) }))
        .filter((g) => g.players.length > 0),
    [teams, players, query],
  );

  return (
    <>
      <PageHeader title="Players" />
      <div className={`${page} space-y-4`}>
        {players.length === 0 ? (
          <div className={`${card} space-y-3 p-6 text-center`}>
            <p className="text-neutral-600">No players yet. Add a team and its players in Settings.</p>
            <Link to="/settings/players" className={btnPrimary}>Add players</Link>
          </div>
        ) : (
          <>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400" width={18} height={18} />
              <input
                type="search"
                className={`${input} pl-9`}
                placeholder="Search name, #, or team"
                aria-label="Search players"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            {groups.length === 0 && <p className="text-center text-neutral-500">No matches for “{query}”.</p>}
            {groups.map(({ team, players: list }) => (
              <section key={team.id}>
                <h2 className="mb-1 px-1 text-xs font-semibold tracking-wide text-neutral-500 uppercase">{team.name}</h2>
                <ul className={`${card} divide-y divide-neutral-100`}>
                  {list.map((p) => (
                    <PlayerRow key={p.id} player={p} />
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </div>
    </>
  );
}
