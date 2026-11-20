import { useState } from 'react';
import type { Situation, Zone } from '../types.ts';
import { ZONES } from '../types.ts';
import { formatShortDate } from '../lib/date.ts';
import { ZONE_LABEL } from '../lib/zones.ts';
import { useStore } from '../store/useStore.ts';
import { useToast } from '../store/useToast.ts';
import MatchPicker from './MatchPicker.tsx';
import Modal from './Modal.tsx';
import OutcomeButtons from './OutcomeButtons.tsx';
import SituationGrid from './SituationGrid.tsx';
import ZonePicker from './ZonePicker.tsx';
import { BackIcon } from './icons.tsx';
import { input } from './ui.ts';

interface Props {
  playerId: string;
  open: boolean;
  onClose: () => void;
}

export default function LogShotModal({ playerId, open, onClose }: Props) {
  return (
    <Modal open={open} onClose={onClose} title="Log shot">
      <Flow playerId={playerId} onClose={onClose} />
    </Modal>
  );
}

type Step = 'match' | 'situation' | 'zones';

/**
 * situation → zone(s) → outcome. One zone = 3 taps. Several zones can be ticked;
 * the outcome tap logs one shot per zone with that outcome, then closes.
 */
function Flow({ playerId, onClose }: { playerId: string; onClose: () => void }) {
  const match = useStore((s) => s.matches.find((m) => m.id === s.activeMatchId));
  const { setActiveMatch, addShot, deleteShot } = useStore.getState();
  const showToast = useToast((s) => s.show);
  const [step, setStep] = useState<Step>(match ? 'situation' : 'match');
  const [returnTo, setReturnTo] = useState<Step>('situation');
  const [situation, setSituation] = useState<Situation>();
  const [zones, setZones] = useState<Zone[]>([]);
  const [note, setNote] = useState('');

  const back: Partial<Record<Step, Step>> = { zones: 'situation' };
  const toggleZone = (z: Zone) =>
    setZones((cur) => (cur.includes(z) ? cur.filter((x) => x !== z) : ZONES.filter((x) => x === z || cur.includes(x))));
  const prev = step === 'match' ? (match ? returnTo : undefined) : back[step];

  return (
    <div className="space-y-4">
      {step !== 'match' && match && (
        <button
          type="button"
          onClick={() => {
            setReturnTo(step);
            setStep('match');
          }}
          className="flex min-h-11 w-full items-center justify-between rounded-xl bg-neutral-100 px-3 text-left text-sm"
        >
          <span className="truncate">
            <span className="text-neutral-500">Match: </span>
            <strong>{match.name}</strong> · {formatShortDate(match.date)}
          </span>
          <span className="ml-2 shrink-0 font-semibold underline">Change</span>
        </button>
      )}
      <div className="flex min-h-11 items-center gap-2 text-sm text-neutral-600">
        {prev && (
          <button type="button" aria-label="Previous step" onClick={() => setStep(prev)} className="flex size-11 items-center justify-center rounded-full bg-neutral-100">
            <BackIcon width={20} height={20} />
          </button>
        )}
        <span>
          {step === 'match' && 'Pick the match'}
          {step === 'situation' && '1 · Situation'}
          {step === 'zones' && <>2 · Zones, then outcome <span className="text-neutral-400">({situation})</span></>}
        </span>
      </div>

      {step === 'match' && (
        <MatchPicker
          selectedId={match?.id ?? null}
          onPick={(id) => {
            setActiveMatch(id);
            setStep(match ? returnTo : 'situation');
          }}
        />
      )}
      {step === 'situation' && <SituationGrid value={situation} onPick={(s) => { setSituation(s); setStep('zones'); }} />}
      {step === 'zones' && match && situation && (
        <>
          <ZonePicker multi selected={zones} onPick={toggleZone} />
          <p className="text-center text-sm text-neutral-500" aria-live="polite">
            {zones.length === 0 ? 'Tap one or more zones' : `${zones.length} zone${zones.length > 1 ? 's' : ''} selected`}
          </p>
          <input className={input} placeholder="Optional note (applies to all)" aria-label="Shot note" value={note} onChange={(e) => setNote(e.target.value)} />
          <OutcomeButtons
            count={zones.length}
            onPick={(outcome) => {
              const notes = note.trim() || undefined;
              const ids = zones.map((zone) => addShot({ playerId, matchId: match.id, situation, zone, outcome, notes }).id);
              const only = zones.length === 1 && zones[0] ? ZONE_LABEL[zones[0]] : `${zones.length} shots`;
              showToast({
                message: `${outcome} · ${situation} · ${only}`,
                actionLabel: 'Undo',
                onAction: () => ids.forEach((id) => deleteShot(id)),
              });
              onClose();
            }}
          />
        </>
      )}
    </div>
  );
}
