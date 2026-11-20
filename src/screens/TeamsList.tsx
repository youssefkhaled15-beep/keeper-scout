import { useMemo } from 'react';
import { Link } from 'react-router';
import PageHeader from '../components/PageHeader.tsx';
import { ChevronIcon } from '../components/icons.tsx';
import { btnPrimary, card, page } from '../components/ui.ts';
import { useStore } from '../store/useStore.ts';

export default function TeamsList() {
  const teams = useStore((s) => s.teams);
  const players = useStore((s) => s.players);
  const shots = useStore((s) => s.shots);

  const rows = useMemo(() => {
    const teamOfPlayer = new Map(players.map((p) => [p.id, p.teamId]));
    return [...teams]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((t) => ({
        team: t,
        players: players.filter((p) => p.teamId === t.id).length,
        shots: shots.filter((s) => teamOfPlayer.get(s.playerId) === t.id).length,
      }));
  }, [teams, players, shots]);

  return (
    <>
      <PageHeader title="Teams" />
      <div className={page}>
        {rows.length === 0 ? (
          <div className={`${card} space-y-3 p-6 text-center`}>
            <p className="text-neutral-600">No teams yet.</p>
            <Link to="/settings/teams" className={btnPrimary}>Add a team</Link>
          </div>
        ) : (
          <ul className={`${card} divide-y divide-neutral-100`}>
            {rows.map((r) => (
              <li key={r.team.id}>
                <Link to={`/teams/${r.team.id}`} className="flex min-h-16 items-center gap-3 px-4">
                  <div className="flex-1">
                    <div className="font-semibold">{r.team.name}</div>
                    <div className="text-sm text-neutral-500">{r.players} players · {r.shots} shots</div>
                  </div>
                  <ChevronIcon className="text-neutral-400" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
