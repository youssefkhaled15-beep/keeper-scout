import { useMemo, useState } from 'react';
import { Navigate, useParams } from 'react-router';
import ChartPanel from '../components/ChartPanel.tsx';
import LogShotModal from '../components/LogShotModal.tsx';
import NotesField from '../components/NotesField.tsx';
import PageHeader from '../components/PageHeader.tsx';
import PlayerHeader from '../components/PlayerHeader.tsx';
import ShotLog from '../components/ShotLog.tsx';
import { PlusIcon } from '../components/icons.tsx';
import { page } from '../components/ui.ts';
import type { SituationFilter } from '../lib/stats.ts';
import { filterShots } from '../lib/stats.ts';
import { useStore } from '../store/useStore.ts';

export default function PlayerDetail() {
  const { playerId } = useParams();
  const player = useStore((s) => s.players.find((p) => p.id === playerId));
  const team = useStore((s) => s.teams.find((t) => t.id === player?.teamId));
  const allShots = useStore((s) => s.shots);
  const shots = useMemo(() => allShots.filter((s) => s.playerId === playerId), [allShots, playerId]);
  const [filter, setFilter] = useState<SituationFilter>('All');
  const [logging, setLogging] = useState(false);
  const visible = useMemo(() => filterShots(shots, filter), [shots, filter]);

  if (!player) return <Navigate to="/players" replace />;

  return (
    <>
      <PageHeader title={player.name} back />
      {/* extra bottom space so the FAB never covers the last shot row */}
      <div className={`${page} space-y-5 pb-24`}>
        <PlayerHeader player={player} teamName={team?.name ?? ''} />
        <ChartPanel shots={shots} label={player.name} filter={filter} onFilterChange={setFilter} />
        <NotesField key={player.id} playerId={player.id} initial={player.notes ?? ''} />
        <ShotLog shots={visible} />
      </div>
      <button
        type="button"
        aria-label="Log shot"
        onClick={() => setLogging(true)}
        className="fixed right-5 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-20 flex size-16 items-center justify-center rounded-full bg-neutral-900 text-white shadow-xl active:bg-neutral-700"
      >
        <PlusIcon width={28} height={28} />
      </button>
      <LogShotModal playerId={player.id} open={logging} onClose={() => setLogging(false)} />
    </>
  );
}
