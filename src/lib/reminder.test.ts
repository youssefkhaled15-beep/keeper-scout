import { expect, test } from 'vitest';
import { shouldRemindBackup } from './reminder.ts';

const DAY = 86_400_000;
const now = 100 * DAY;

test('no shots → no reminder', () => expect(shouldRemindBackup(0, null, now)).toBe(false));
test('shots, never backed up → remind', () => expect(shouldRemindBackup(1, null, now)).toBe(true));
test('backed up 6 days ago → no reminder', () => expect(shouldRemindBackup(5, now - 6 * DAY, now)).toBe(false));
test('backed up 7 days ago → remind', () => expect(shouldRemindBackup(5, now - 7 * DAY, now)).toBe(true));
