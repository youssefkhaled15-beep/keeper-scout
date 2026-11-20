import { useState } from 'react';
import { Link } from 'react-router';
import type { Player } from '../types.ts';
import Modal from './Modal.tsx';

/** Name, number, team, positions and a tappable reference photo (view-only). */
export default function PlayerHeader({ player, teamName }: { player: Player; teamName: string }) {
  const [viewing, setViewing] = useState(false);
  return (
    <div className="flex items-center gap-4">
      {player.photoDataUrl ? (
        <button
          type="button"
          onClick={() => setViewing(true)}
          aria-label="View reference photo"
          className="size-16 shrink-0 overflow-hidden rounded-2xl border border-neutral-200"
        >
          <img src={player.photoDataUrl} alt="" className="size-full object-cover" />
        </button>
      ) : (
        <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-neutral-100 text-xl font-bold text-neutral-400">
          {player.number ?? player.name.charAt(0)}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="truncate text-xl font-bold">
          {player.number !== undefined && <span className="mr-1.5 text-neutral-400">#{player.number}</span>}
          {player.name}
        </div>
        <div className="text-sm text-neutral-500">
          {teamName}
          {player.positions.length > 0 && ` · ${player.positions.join(' · ')}`}
        </div>
      </div>
      <Link to={`/settings/players/${player.id}`} className="min-h-11 content-center px-2 text-sm font-semibold text-neutral-600">
        Edit
      </Link>
      {player.photoDataUrl && (
        <Modal open={viewing} onClose={() => setViewing(false)} title={player.name}>
          <img src={player.photoDataUrl} alt={`Reference for ${player.name}`} className="w-full rounded-xl" />
        </Modal>
      )}
    </div>
  );
}
