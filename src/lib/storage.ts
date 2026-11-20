export type PersistStatus = 'granted' | 'not-granted' | 'unsupported';

/**
 * Ask the browser to keep our data (navigator.storage.persist). The browser may refuse;
 * behaviour on iOS Safari is TBC by dev on a real device. Never throws.
 */
export async function requestPersist(): Promise<PersistStatus> {
  try {
    if (!navigator.storage?.persist) return 'unsupported';
    if (await navigator.storage.persisted()) return 'granted';
    return (await navigator.storage.persist()) ? 'granted' : 'not-granted';
  } catch {
    return 'unsupported';
  }
}

export async function getPersistStatus(): Promise<PersistStatus> {
  try {
    if (!navigator.storage?.persisted) return 'unsupported';
    return (await navigator.storage.persisted()) ? 'granted' : 'not-granted';
  } catch {
    return 'unsupported';
  }
}

/** Size of the saved state string, in KB (characters / 1024). */
export function savedKB(key: string): number {
  try {
    return Math.round(((localStorage.getItem(key)?.length ?? 0) / 1024) * 10) / 10;
  } catch {
    return 0;
  }
}

/** Trigger a file download via Blob + <a download>. */
export function downloadText(filename: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Share a file via the Web Share API if the browser supports sharing files. */
export function canShareFile(file: File): boolean {
  return typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
}

export const REMINDER_DAYS = 7;
