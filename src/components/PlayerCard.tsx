import { Link } from 'react-router';
import type { Player, Shot } from '../types.ts';
import { countShots, situationBreakdown } from '../lib/stats.ts';
import Counters from './Counters.tsx';
import GoalChart from './GoalChart.tsx';
import { card } from './ui.ts';

/** Match Prep card: mini chart, counters, notes and situation breakdown. */
export default function PlayerCard({ player, shots }: { player: Player; shots: readonly Shot[] }) {
  const breakdown = situationBreakdown(shots);
  return (
    <article className={`${card} space-y-3 p-4`}>
      <Link to={`/players/${player.id}`} className="flex items-center gap-3">
        {player.photoDataUrl ? (
          <img src={player.photoDataUrl} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
        ) : (
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-neutral-100 font-bold text-neutral-400">
            {player.number ?? player.name.charAt(0)}
          </div>
        )}
        <div className="min-w-0">
          <h3 className="truncate font-bold">
            {player.number !== undefined && <span className="mr-1 text-neutral-400">#{player.number}</span>}
            {player.name}
          </h3>
          {player.positions.length > 0 && <p className="text-xs text-neutral-500">{player.positions.join(' · ')}</p>}
        </div>
      </Link>
      <GoalChart shots={shots} size="mini" label={player.name} />
      <Counters counts={countShots(shots)} compact />
      {breakdown.length > 0 && (
        <p className="text-xs text-neutral-600">{breakdown.map((b) => `${b.situation} ${b.count}`).join(' · ')}</p>
      )}
      {player.notes && <p className="text-sm whitespace-pre-wrap text-neutral-800">{player.notes}</p>}
    </article>
  );
}
