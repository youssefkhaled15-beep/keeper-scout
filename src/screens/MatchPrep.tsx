import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import PageHeader from '../components/PageHeader.tsx';
import PlayerCard from '../components/PlayerCard.tsx';
import { input, label, page } from '../components/ui.ts';
import { comparePlayers } from '../lib/players.ts';
import { useStore } from '../store/useStore.ts';

/** Screen-only prep sheet: pick an opponent, scroll player cards (no print — decided P2). */
export default function MatchPrep() {
  const [params, setParams] = useSearchParams();
  const teamId = params.get('team') ?? '';
  const teams = useStore((s) => s.teams);
  const allPlayers = useStore((s) => s.players);
  const allShots = useStore((s) => s.shots);
  const sortedTeams = useMemo(() => [...teams].sort((a, b) => a.name.localeCompare(b.name)), [teams]);
  const players = useMemo(() => allPlayers.filter((p) => p.teamId === teamId).sort(comparePlayers), [allPlayers, teamId]);

  return (
    <>
      <PageHeader title="Match Prep" />
      <div className={`${page} space-y-4`}>
        <div>
          <label className={label} htmlFor="prep-team">Opponent</label>
          <select
            id="prep-team"
            className={input}
            value={teamId}
            onChange={(e) => setParams(e.target.value ? { team: e.target.value } : {}, { replace: true })}
          >
            <option value="">Choose a team…</option>
            {sortedTeams.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
        {teamId && players.length === 0 && <p className="text-sm text-neutral-500">No players in this team.</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          {players.map((p) => (
            <PlayerCard key={p.id} player={p} shots={allShots.filter((s) => s.playerId === p.id)} />
          ))}
        </div>
      </div>
    </>
  );
}
