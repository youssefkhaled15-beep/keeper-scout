import { useMemo } from 'react';
import { Navigate, useParams } from 'react-router';
import ChartPanel from '../components/ChartPanel.tsx';
import PageHeader from '../components/PageHeader.tsx';
import PlayerRow from '../components/PlayerRow.tsx';
import { card, page } from '../components/ui.ts';
import { comparePlayers } from '../lib/players.ts';
import { shotsForPlayers } from '../lib/stats.ts';
import { useStore } from '../store/useStore.ts';

export default function TeamDetail() {
  const { teamId } = useParams();
  const team = useStore((s) => s.teams.find((t) => t.id === teamId));
  const allPlayers = useStore((s) => s.players);
  const allShots = useStore((s) => s.shots);
  const players = useMemo(() => allPlayers.filter((p) => p.teamId === teamId).sort(comparePlayers), [allPlayers, teamId]);
  const shots = useMemo(() => shotsForPlayers(allShots, new Set(players.map((p) => p.id))), [allShots, players]);

  if (!team) return <Navigate to="/teams" replace />;

  return (
    <>
      <PageHeader title={team.name} back />
      <div className={`${page} space-y-5`}>
        <ChartPanel shots={shots} label={`${team.name} (all players)`} />
        <section>
          <h2 className="mb-2 text-sm font-semibold">Players <span className="font-normal text-neutral-400">({players.length})</span></h2>
          {players.length === 0 ? (
            <p className="text-sm text-neutral-500">No players in this team yet.</p>
          ) : (
            <ul className={`${card} divide-y divide-neutral-100`}>
              {players.map((p) => (
                <PlayerRow key={p.id} player={p} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
