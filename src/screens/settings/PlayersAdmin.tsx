import { Link } from 'react-router';
import PageHeader from '../../components/PageHeader.tsx';
import { ChevronIcon, PlusIcon } from '../../components/icons.tsx';
import { btnPrimary, card, page } from '../../components/ui.ts';
import { groupPlayersByTeam } from '../../lib/players.ts';
import { useStore } from '../../store/useStore.ts';

export default function PlayersAdmin() {
  const teams = useStore((s) => s.teams);
  const players = useStore((s) => s.players);
  const groups = groupPlayersByTeam(teams, players);

  return (
    <>
      <PageHeader title="Players" back hideGear />
      <div className={`${page} space-y-4`}>
        {teams.length === 0 ? (
          <p className="text-neutral-600">
            Add a team first.{' '}
            <Link to="/settings/teams" className="font-semibold underline">
              Go to Teams
            </Link>
          </p>
        ) : (
          <Link to="/settings/players/new" className={`${btnPrimary} w-full`}>
            <PlusIcon width={18} height={18} /> Add player
          </Link>
        )}
        {groups.map(({ team, players: list }) => (
          <section key={team.id}>
            <h2 className="mb-1 px-1 text-xs font-semibold tracking-wide text-neutral-500 uppercase">{team.name}</h2>
            {list.length === 0 ? (
              <p className="px-1 text-sm text-neutral-400">No players</p>
            ) : (
              <ul className={`${card} divide-y divide-neutral-100`}>
                {list.map((p) => (
                  <li key={p.id}>
                    <Link to={`/settings/players/${p.id}`} className="flex min-h-12 items-center gap-3 px-4">
                      <span className="w-8 text-right font-mono text-sm text-neutral-500">
                        {p.number !== undefined ? `#${p.number}` : ''}
                      </span>
                      <span className="flex-1 font-medium">{p.name}</span>
                      <span className="text-xs text-neutral-500">{p.positions.join(' · ')}</span>
                      <ChevronIcon className="text-neutral-400" width={18} height={18} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
