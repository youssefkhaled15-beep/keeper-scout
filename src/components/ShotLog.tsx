import { useMemo, useState } from 'react';
import type { Shot } from '../types.ts';
import { newestFirst } from '../lib/stats.ts';
import { useStore } from '../store/useStore.ts';
import { useToast } from '../store/useToast.ts';
import EditShotModal from './EditShotModal.tsx';
import ShotRow from './ShotRow.tsx';
import { card } from './ui.ts';

/** Newest-first shot list with tap-to-edit and swipe-to-delete (+ Undo). */
export default function ShotLog({ shots }: { shots: readonly Shot[] }) {
  const matches = useStore((s) => s.matches);
  const { deleteShot, restoreShot } = useStore.getState();
  const showToast = useToast((s) => s.show);
  const [editing, setEditing] = useState<Shot | null>(null);
  const sorted = useMemo(() => newestFirst(shots), [shots]);
  const matchById = useMemo(() => new Map(matches.map((m) => [m.id, m])), [matches]);

  const remove = (shot: Shot) => {
    const removed = deleteShot(shot.id);
    setEditing(null);
    if (removed) showToast({ message: 'Shot deleted', actionLabel: 'Undo', onAction: () => restoreShot(removed) });
  };

  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold">Shot log <span className="font-normal text-neutral-400">({shots.length})</span></h2>
      {sorted.length === 0 ? (
        <p className="text-sm text-neutral-500">No shots yet. Tap + to log one.</p>
      ) : (
        <ul className={`${card} divide-y divide-neutral-100 overflow-hidden`}>
          {sorted.map((s) => (
            <ShotRow key={s.id} shot={s} match={matchById.get(s.matchId)} onEdit={setEditing} onDelete={remove} />
          ))}
        </ul>
      )}
      <EditShotModal shot={editing} onClose={() => setEditing(null)} onDelete={remove} />
    </section>
  );
}
