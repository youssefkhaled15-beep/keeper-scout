import { describe, expect, test } from 'vitest';
import type { AppData } from '../types.ts';
import { DEFAULT_SITUATIONS, EMPTY_DATA } from '../types.ts';
import { backupFilename, buildBackup, parseBackup } from './backup.ts';

const data: AppData = {
  situations: [...DEFAULT_SITUATIONS],
  teams: [{ id: 't1', name: 'Zamalek', createdAt: 1 }],
  players: [
    { id: 'p1', teamId: 't1', name: 'Khaled Walid', number: 9, positions: ['LB', 'CB'], notes: 'likes TL', photoDataUrl: 'data:image/jpeg;base64,AAAA', createdAt: 2 },
  ],
  matches: [{ id: 'm1', name: 'Ahly vs Zamalek', date: '2026-10-12', createdAt: 3 }],
  shots: [
    { id: 's1', playerId: 'p1', matchId: 'm1', situation: 'Fastbreak', zone: 'TL', outcome: 'Goal', createdAt: 4 },
    { id: 's2', playerId: 'p1', matchId: 'm1', situation: '9m Left', zone: 'BR', outcome: 'Saved', notes: 'bounce', createdAt: 5 },
  ],
  activeMatchId: 'm1',
  lastBackupAt: null,
};

describe('backup', () => {
  test('export → clear → import restores identical state', () => {
    const now = 1_700_000_000_000;
    const stateAfterExport: AppData = { ...data, lastBackupAt: now }; // store marks backup time
    const text = JSON.stringify(buildBackup(data, now));
    const cleared: AppData = { ...EMPTY_DATA };
    expect(cleared.shots).toHaveLength(0);
    const res = parseBackup(text);
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.data).toEqual(stateAfterExport);
  });

  test('filename uses local date', () => {
    expect(backupFilename(new Date(2026, 10, 20))).toBe('keeper-scout-backup-2026-11-20.json');
  });

  test.each([
    ['not json', '{oops'],
    ['wrong app', JSON.stringify({ app: 'other', version: 1, data: {} })],
    ['bad zone', JSON.stringify(buildBackup({ ...data, shots: [{ ...data.shots[0], zone: 'XX' }] } as unknown as AppData, 1))],
    ['removed outcome', JSON.stringify(buildBackup({ ...data, shots: [{ ...data.shots[0], outcome: 'Missed' }] } as unknown as AppData, 1))],
    ['orphan shot', JSON.stringify(buildBackup({ ...data, players: [] }, 1))],
  ])('rejects %s', (_, text) => {
    expect(parseBackup(text).ok).toBe(false);
  });
});
