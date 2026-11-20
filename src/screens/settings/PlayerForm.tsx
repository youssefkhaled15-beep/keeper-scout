import { useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import ConfirmDialog from '../../components/ConfirmDialog.tsx';
import PageHeader from '../../components/PageHeader.tsx';
import PhotoField from '../../components/PhotoField.tsx';
import PositionPicker from '../../components/PositionPicker.tsx';
import { btnGhostDanger, btnPrimary, input, label, page } from '../../components/ui.ts';
import { useStore } from '../../store/useStore.ts';
import type { Player, Position } from '../../types.ts';

/** Create (/settings/players/new) or edit (/settings/players/:playerId). */
export default function PlayerForm() {
  const { playerId } = useParams();
  const player = useStore((s) => s.players.find((p) => p.id === playerId));
  const teams = useStore((s) => s.teams);
  if (playerId && !player) return <Navigate to="/settings/players" replace />;
  if (teams.length === 0) return <Navigate to="/settings/teams" replace />;
  return <Form key={playerId ?? 'new'} player={player} />;
}

function Form({ player }: { player: Player | undefined }) {
  const navigate = useNavigate();
  const allTeams = useStore((s) => s.teams);
  const teams = useMemo(() => [...allTeams].sort((a, b) => a.name.localeCompare(b.name)), [allTeams]);
  const shotCount = useStore((s) => (player ? s.shots.filter((x) => x.playerId === player.id).length : 0));
  const { addPlayer, updatePlayer, deletePlayer } = useStore.getState();

  const [name, setName] = useState(player?.name ?? '');
  const [number, setNumber] = useState(player?.number !== undefined ? String(player.number) : '');
  const [teamId, setTeamId] = useState(player?.teamId ?? teams[0]?.id ?? '');
  const [positions, setPositions] = useState<Position[]>(player?.positions ?? []);
  const [photo, setPhoto] = useState<string | undefined>(player?.photoDataUrl);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const numberValid = number === '' || /^\d{1,3}$/.test(number);
  const canSave = name.trim() !== '' && teamId !== '' && numberValid;

  const save = () => {
    const data = {
      name: name.trim(),
      teamId,
      positions,
      number: number === '' ? undefined : Number(number),
      photoDataUrl: photo,
    };
    if (player) updatePlayer(player.id, data);
    else addPlayer(data);
    navigate(-1);
  };

  return (
    <>
      <PageHeader title={player ? 'Edit player' : 'New player'} back hideGear />
      <form
        className={`${page} space-y-5`}
        onSubmit={(e) => {
          e.preventDefault();
          if (canSave) save();
        }}
      >
        <div>
          <label className={label} htmlFor="pf-name">Name</label>
          <input id="pf-name" className={input} value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="flex gap-3">
          <div className="w-28">
            <label className={label} htmlFor="pf-number">Number</label>
            <input
              id="pf-number"
              className={input}
              inputMode="numeric"
              value={number}
              onChange={(e) => setNumber(e.target.value.trim())}
              aria-invalid={!numberValid}
            />
          </div>
          <div className="flex-1">
            <label className={label} htmlFor="pf-team">Team</label>
            <select id="pf-team" className={input} value={teamId} onChange={(e) => setTeamId(e.target.value)}>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <span className={label}>Positions</span>
          <PositionPicker value={positions} onChange={setPositions} />
        </div>
        <div>
          <span className={label}>Reference photo</span>
          <PhotoField value={photo} onChange={setPhoto} />
        </div>
        <button type="submit" className={`${btnPrimary} w-full`} disabled={!canSave}>
          {player ? 'Save changes' : 'Add player'}
        </button>
        {player && (
          <button type="button" className={`${btnGhostDanger} w-full`} onClick={() => setConfirmDelete(true)}>
            Delete player
          </button>
        )}
      </form>
      {player && (
        <ConfirmDialog
          open={confirmDelete}
          title="Delete player?"
          message={`Delete ${player.name} and their ${shotCount} logged shots? This cannot be undone.`}
          confirmLabel="Delete"
          destructive
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            deletePlayer(player.id);
            navigate('/settings/players', { replace: true });
          }}
        />
      )}
    </>
  );
}
