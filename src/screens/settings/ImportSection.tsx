import { useRef, useState } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog.tsx';
import { btnSecondary } from '../../components/ui.ts';
import { parseBackup } from '../../lib/backup.ts';
import { useStore } from '../../store/useStore.ts';
import { useToast } from '../../store/useToast.ts';
import type { AppData } from '../../types.ts';

/** Pick a backup JSON → validate → confirm → replace ALL data (never merges). */
export default function ImportSection() {
  const fileRef = useRef<HTMLInputElement>(null);
  const replaceAll = useStore((s) => s.replaceAll);
  const show = useToast((s) => s.show);
  const [pending, setPending] = useState<AppData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onFile = async (file: File | undefined) => {
    if (fileRef.current) fileRef.current.value = '';
    if (!file) return;
    setError(null);
    const res = parseBackup(await file.text());
    if (res.ok) setPending(res.data);
    else setError(res.error);
  };

  return (
    <div className="space-y-2">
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
      <ConfirmDialog
        open={pending !== null}
        title="Replace all data?"
        message={
          pending
            ? `This replaces ALL current data with the backup: ${pending.teams.length} teams, ${pending.players.length} players, ${pending.matches.length} matches, ${pending.shots.length} shots.`
            : ''
        }
        confirmLabel="Replace"
        destructive
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (pending) replaceAll(pending);
          setPending(null);
          show({ message: 'Backup imported' });
        }}
      />
    </div>
  );
}
