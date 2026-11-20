import { useMemo } from 'react';
import { Navigate, useParams } from 'react-router';
import ChartPanel from '../components/ChartPanel.tsx';
import NotesField from '../components/NotesField.tsx';
import PageHeader from '../components/PageHeader.tsx';
import PlayerHeader from '../components/PlayerHeader.tsx';
import { page } from '../components/ui.ts';
import { useStore } from '../store/useStore.ts';

export default function PlayerDetail() {
  const { playerId } = useParams();
  const player = useStore((s) => s.players.find((p) => p.id === playerId));
  const team = useStore((s) => s.teams.find((t) => t.id === player?.teamId));
  const allShots = useStore((s) => s.shots);
  const shots = useMemo(() => allShots.filter((s) => s.playerId === playerId), [allShots, playerId]);

  if (!player) return <Navigate to="/players" replace />;

  return (
    <>
      <PageHeader title={player.name} back />
      <div className={`${page} space-y-5`}>
        <PlayerHeader player={player} teamName={team?.name ?? ''} />
        <ChartPanel shots={shots} label={player.name} />
        <NotesField key={player.id} playerId={player.id} initial={player.notes ?? ''} />
      </div>
    </>
  );
}
