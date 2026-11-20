import { Link } from 'react-router';
import type { Player } from '../types.ts';
import { useStore } from '../store/useStore.ts';
import { ChevronIcon } from './icons.tsx';

/** List row linking to Player Detail: #, name, positions, shot count. */
export default function PlayerRow({ player }: { player: Player }) {
  const shotCount = useStore((s) => s.shots.filter((x) => x.playerId === player.id).length);
  return (
    <li>
      <Link to={`/players/${player.id}`} className="flex min-h-14 items-center gap-3 px-4">
        <span className="w-9 text-right font-mono text-sm text-neutral-500">
          {player.number !== undefined ? `#${player.number}` : ''}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{player.name}</span>
          {player.positions.length > 0 && (
            <span className="block text-xs text-neutral-500">{player.positions.join(' · ')}</span>
          )}
        </span>
        <span className="text-sm text-neutral-500 tabular-nums">{shotCount}</span>
        <ChevronIcon className="text-neutral-400" width={18} height={18} />
      </Link>
    </li>
  );
}
