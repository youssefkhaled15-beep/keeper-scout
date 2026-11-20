import { useMemo, useState } from 'react';
import type { Outcome, Shot, Situation, Zone } from '../types.ts';
import { formatShortDate } from '../lib/date.ts';
import { useStore } from '../store/useStore.ts';
import Modal from './Modal.tsx';
import OutcomeButtons from './OutcomeButtons.tsx';
import SituationGrid from './SituationGrid.tsx';
import ZonePicker from './ZonePicker.tsx';
import { btnPrimary, btnGhostDanger, input, label } from './ui.ts';

interface Props {
  shot: Shot | null;
  onClose: () => void;
  onDelete: (shot: Shot) => void;
}

export default function EditShotModal({ shot, onClose, onDelete }: Props) {
  return (
    <Modal open={shot !== null} onClose={onClose} title="Edit shot">
      {shot && <EditForm key={shot.id} shot={shot} onClose={onClose} onDelete={onDelete} />}
    </Modal>
  );
}

function EditForm({ shot, onClose, onDelete }: { shot: Shot; onClose: () => void; onDelete: (s: Shot) => void }) {
  const matches = useStore((s) => s.matches);
  const updateShot = useStore((s) => s.updateShot);
  const sortedMatches = useMemo(() => [...matches].sort((a, b) => b.date.localeCompare(a.date)), [matches]);
  const [matchId, setMatchId] = useState(shot.matchId);
  const [situation, setSituation] = useState<Situation>(shot.situation);
  const [zone, setZone] = useState<Zone>(shot.zone);
  const [outcome, setOutcome] = useState<Outcome>(shot.outcome);
  const [note, setNote] = useState(shot.notes ?? '');

  return (
    <div className="space-y-5">
      <div>
        <label className={label} htmlFor="es-match">Match</label>
        <select id="es-match" className={input} value={matchId} onChange={(e) => setMatchId(e.target.value)}>
          {sortedMatches.map((m) => (
            <option key={m.id} value={m.id}>{m.name} · {formatShortDate(m.date)}</option>
          ))}
        </select>
      </div>
      <div>
        <span className={label}>Situation</span>
        <SituationGrid value={situation} onPick={setSituation} />
      </div>
      <div>
        <span className={label}>Zone</span>
        <ZonePicker selected={[zone]} onPick={setZone} />
      </div>
      <div>
        <span className={label}>Outcome</span>
        <OutcomeButtons value={outcome} onPick={setOutcome} />
      </div>
      <div>
        <label className={label} htmlFor="es-note">Note</label>
        <input id="es-note" className={input} value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <button
        type="button"
        className={`${btnPrimary} w-full`}
        onClick={() => {
          updateShot(shot.id, { matchId, situation, zone, outcome, notes: note.trim() || undefined });
          onClose();
        }}
      >
        Save changes
      </button>
      <button type="button" className={`${btnGhostDanger} w-full`} onClick={() => onDelete(shot)}>
        Delete shot
      </button>
    </div>
  );
}
