import { useEffect, useState } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog.tsx';
import PageHeader from '../../components/PageHeader.tsx';
import { btnDanger, btnPrimary, btnSecondary, card, page } from '../../components/ui.ts';
import { useExportBackup } from '../../hooks/useExportBackup.ts';
import { getPersistStatus, requestPersist, savedKB, type PersistStatus } from '../../lib/storage.ts';
import { STORAGE_KEY, useStore } from '../../store/useStore.ts';
import { useToast } from '../../store/useToast.ts';
import ImportSection from './ImportSection.tsx';

const PERSIST_TEXT: Record<PersistStatus, string> = {
  granted: 'Granted — the browser has agreed to keep this data.',
  'not-granted': 'Not granted — the browser may clear data if storage runs low. Back up regularly.',
  unsupported: 'Not supported by this browser — back up regularly.',
};

export default function DataAdmin() {
  const lastBackupAt = useStore((s) => s.lastBackupAt);
  const shots = useStore((s) => s.shots);
  const clearAll = useStore((s) => s.clearAll);
  const show = useToast((s) => s.show);
  const { download, share, shareSupported } = useExportBackup();
  const [persist, setPersist] = useState<PersistStatus | null>(null);
  const [clearStep, setClearStep] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    void getPersistStatus().then(setPersist);
  }, []);

  return (
    <>
      <PageHeader title="Backup & data" back hideGear />
      <div className={`${page} space-y-5`}>
        <section className={`${card} space-y-3 p-4`}>
          <h2 className="font-bold">Backup</h2>
          <p className="text-sm text-neutral-600">
            Your data lives only on this device. Export a backup file and keep it somewhere safe (Files, Drive, email).
          </p>
          <p className="text-sm">
            Last backup:{' '}
            <strong>{lastBackupAt ? new Date(lastBackupAt).toLocaleString('en-GB') : 'never'}</strong>
          </p>
          <button type="button" className={`${btnPrimary} w-full`} onClick={download}>
            Export backup (.json)
          </button>
          {shareSupported && (
            <button type="button" className={`${btnSecondary} w-full`} onClick={() => void share()}>
              Share backup…
            </button>
          )}
        </section>

        <section className={`${card} space-y-3 p-4`}>
          <h2 className="font-bold">Restore</h2>
          <ImportSection />
        </section>

        <section className={`${card} space-y-2 p-4 text-sm`}>
          <h2 className="font-bold">Storage</h2>
          <p>Saved data: {savedKB(STORAGE_KEY)} KB · {shots.length} shots</p>
          <p>Keep-data permission: {persist ? PERSIST_TEXT[persist] : '…'}</p>
          {persist === 'not-granted' && (
            <button type="button" className={btnSecondary} onClick={() => void requestPersist().then(setPersist)}>
              Ask the browser again
            </button>
          )}
        </section>

        <section className={`${card} space-y-3 border-red-200 p-4`}>
          <h2 className="font-bold text-red-700">Danger zone</h2>
          <button type="button" className={`${btnDanger} w-full`} onClick={() => setClearStep(1)}>
            Clear all data
          </button>
        </section>
      </div>

      <ConfirmDialog
        open={clearStep === 1}
        title="Clear all data?"
        message="This deletes every team, player, photo, match and shot on this device. Export a backup first if you might need it."
        confirmLabel="Continue"
        destructive
        onCancel={() => setClearStep(0)}
        onConfirm={() => setClearStep(2)}
      />
      <ConfirmDialog
        open={clearStep === 2}
        title="Are you absolutely sure?"
        message="This cannot be undone."
        confirmLabel="Delete everything"
        destructive
        requireText="DELETE"
        onCancel={() => setClearStep(0)}
        onConfirm={() => {
          clearAll();
          setClearStep(0);
          show({ message: 'All data cleared' });
        }}
      />
    </>
  );
}
