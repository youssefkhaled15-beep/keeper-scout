import { useRef, useState } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog.tsx';
import Modal from '../../components/Modal.tsx';
import { btnDanger, btnPrimary, btnSecondary } from '../../components/ui.ts';
import { parseBackup } from '../../lib/backup.ts';
import { pickData } from '../../lib/dataOps.ts';
import { mergeData } from '../../lib/merge.ts';
import { useStore } from '../../store/useStore.ts';
import { useToast } from '../../store/useToast.ts';
import type { AppData } from '../../types.ts';

/** Pick a backup JSON → validate → choose Merge (add a friend's data) or Replace all. */
export default function ImportSection() {
  const fileRef = useRef<HTMLInputElement>(null);
  const replaceAll = useStore((s) => s.replaceAll);
  const show = useToast((s) => s.show);
  const [pending, setPending] = useState<AppData | null>(null);
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFile = async (file: File | undefined) => {
    if (fileRef.current) fileRef.current.value = '';
    if (!file) return;
    setError(null);
    const res = parseBackup(await file.text());
    if (res.ok) setPending(res.data);
    else setError(res.error);
  };

  const merge = () => {
    if (!pending) return;
    const { data, summary } = mergeData(pickData(useStore.getState()), pending);
    replaceAll(data);
    setPending(null);
    show({
      message: `Merged: +${summary.shots} shots, +${summary.players} players, +${summary.teams} teams, +${summary.matches} matches${
        summary.duplicateShots ? ` (${summary.duplicateShots} already here)` : ''
      }`,
    });
  };

  return (
    <div className="space-y-2">
      <p className="text-sm text-neutral-600">
        Restore your own backup, or <strong>merge</strong> a backup file a friend sent you. Merging adds their teams,
        players and shots next to yours, matching by name.
      </p>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        aria-label="Choose backup file"
        onChange={(e) => void onFile(e.target.files?.[0])}
      />
      <button type="button" className={`${btnSecondary} w-full`} onClick={() => fileRef.current?.click()}>
        Import backup…
      </button>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

      <Modal open={pending !== null && !confirmReplace} onClose={() => setPending(null)} title="Import backup">
        {pending && (
          <div className="space-y-3">
            <p className="text-neutral-700">
              This file has {pending.teams.length} teams, {pending.players.length} players, {pending.matches.length}{' '}
              matches and {pending.shots.length} shots.
            </p>
            <button type="button" className={`${btnPrimary} w-full`} onClick={merge}>
              Merge into my data
            </button>
            <p className="text-xs text-neutral-500">
              Your own notes, numbers and photos are kept. Theirs only fill gaps. Importing the same file twice adds nothing.
            </p>
            <button type="button" className={`${btnDanger} w-full`} onClick={() => setConfirmReplace(true)}>
              Replace all my data
            </button>
          </div>
        )}
      </Modal>
      <ConfirmDialog
        open={pending !== null && confirmReplace}
        title="Replace all data?"
        message="This deletes ALL your current data and replaces it with the file. Use this to restore your own backup."
        confirmLabel="Replace"
        destructive
        onCancel={() => setConfirmReplace(false)}
        onConfirm={() => {
          if (pending) replaceAll(pending);
          setPending(null);
          setConfirmReplace(false);
          show({ message: 'Backup restored' });
        }}
      />
    </div>
  );
}
