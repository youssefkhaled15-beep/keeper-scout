import { daysSince } from './date.ts';
import { REMINDER_DAYS } from './storage.ts';

/** Remind when there is data worth losing and no backup in the last REMINDER_DAYS days. */
export function shouldRemindBackup(shotCount: number, lastBackupAt: number | null, now: number): boolean {
  if (shotCount === 0) return false;
  if (lastBackupAt === null) return true;
  return daysSince(lastBackupAt, now) >= REMINDER_DAYS;
}
