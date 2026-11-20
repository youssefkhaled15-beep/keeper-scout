import { useCallback } from 'react';
import { backupFilename, buildBackup } from '../lib/backup.ts';
import { pickData } from '../lib/dataOps.ts';
import { canShareFile, downloadText } from '../lib/storage.ts';
import { useStore } from '../store/useStore.ts';
import { useToast } from '../store/useToast.ts';

/** Returns { download, share, shareSupported }. Both record lastBackupAt on success. */
export function useExportBackup() {
  const show = useToast((s) => s.show);

  const prepare = useCallback(() => {
    const now = Date.now();
    const text = JSON.stringify(buildBackup(pickData(useStore.getState()), now), null, 2);
    return { now, text, name: backupFilename(new Date(now)) };
  }, []);

  const download = useCallback(() => {
    const { now, text, name } = prepare();
    downloadText(name, text);
    useStore.getState().markBackedUp(now);
    show({ message: `Saved ${name}` });
  }, [prepare, show]);

  const share = useCallback(async () => {
    const { now, text, name } = prepare();
    const file = new File([text], name, { type: 'application/json' });
    try {
      await navigator.share({ files: [file], title: name });
      useStore.getState().markBackedUp(now);
      show({ message: 'Backup shared' });
    } catch {
      // User cancelled or share failed: do not mark as backed up.
    }
  }, [prepare, show]);

  const shareSupported = canShareFile(new File(['{}'], 'probe.json', { type: 'application/json' }));
  return { download, share, shareSupported };
}
