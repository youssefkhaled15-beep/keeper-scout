import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { shouldRemindBackup } from '../lib/reminder.ts';
import { useStore } from '../store/useStore.ts';

/** Nudges an export when data has never been backed up or the last backup is old. */
export default function BackupBanner() {
  const shotCount = useStore((s) => s.shots.length);
  const lastBackupAt = useStore((s) => s.lastBackupAt);
  const { pathname } = useLocation();
  const [snoozed, setSnoozed] = useState(false);
  const [now] = useState(() => Date.now());

  if (snoozed || pathname.startsWith('/settings/data') || !shouldRemindBackup(shotCount, lastBackupAt, now)) return null;

  return (
    <div role="alert" className="border-b border-amber-300 bg-amber-50">
      <div className="mx-auto flex max-w-2xl items-center gap-2 px-4 py-2 text-sm">
        <span className="flex-1 text-amber-900">
          {lastBackupAt === null ? 'Your data has never been backed up.' : 'Your last backup is over a week old.'}
        </span>
        <Link to="/settings/data" className="min-h-11 content-center rounded-lg px-2 font-bold text-amber-900 underline">
          Back up
        </Link>
        <button type="button" onClick={() => setSnoozed(true)} className="min-h-11 rounded-lg px-2 text-amber-800">
          Later
        </button>
      </div>
    </div>
  );
}
