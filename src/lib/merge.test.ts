import { describe, expect, test } from 'vitest';
import type { AppData, Shot } from '../types.ts';
import { DEFAULT_SITUATIONS } from '../types.ts';
import { mergeData } from './merge.ts';
import { validateBackup, buildBackup } from './backup.ts';

const shot = (id: string, playerId: string, matchId: string): Shot =>
  ({ id, playerId, matchId, situation: '6m Middle', zone: 'TL', outcome: 'Goal', createdAt: 1 });

const mine: AppData = {
  situations: [...DEFAULT_SITUATIONS],
  teams: [{ id: 'tA', name: 'Zamalek', createdAt: 1 }],
  players: [{ id: 'pA', teamId: 'tA', name: 'Khaled Walid', positions: ['LB'], notes: 'my note', createdAt: 1 }],
  matches: [{ id: 'mA', name: 'Ahly vs Zamalek', date: '2026-10-12', createdAt: 1 }],
  shots: [shot('s1', 'pA', 'mA')],
  activeMatchId: 'mA',
  lastBackupAt: 111,
};

// Friend created the same team/player/match independently (different ids), plus new ones.
const friend: AppData = {
  situations: [...DEFAULT_SITUATIONS, 'Penalty throw'],
  teams: [{ id: 'tF', name: ' zamalek ', createdAt: 2 }, { id: 'tG', name: 'Smouha', createdAt: 2 }],
  players: [
    { id: 'pF', teamId: 'tF', name: 'khaled walid', number: 9, positions: ['CB'], notes: 'friend note', situationNotes: { '6m Middle': 'low', 'Penalty throw': 'waits' }, createdAt: 2 },
    { id: 'pG', teamId: 'tG', name: 'Castelo', positions: ['RW'], createdAt: 2 },
  ],
  matches: [{ id: 'mF', name: 'Ahly vs Zamalek', date: '2026-10-12', createdAt: 2 }, { id: 'mG', name: 'Smouha vs X', date: '2026-11-01', createdAt: 2 }],
  shots: [shot('f1', 'pF', 'mF'), shot('f2', 'pG', 'mG'), shot('s1', 'pA', 'mA')],
  activeMatchId: 'mG',
  lastBackupAt: 999,
};

describe('mergeData', () => {
  const { data, summary } = mergeData(mine, friend);

  test('matches by name, adds new records', () => {
    expect(data.teams.map((t) => t.name)).toEqual(['Zamalek', 'Smouha']);
    expect(data.players).toHaveLength(2);
    expect(data.matches).toHaveLength(2);
    expect(summary).toEqual({ teams: 1, players: 1, matches: 1, shots: 2, duplicateShots: 1 });
  });

  test("friend's shots on a shared player point to my player and match", () => {
    const f1 = data.shots.find((s) => s.id === 'f1');
    expect(f1).toMatchObject({ playerId: 'pA', matchId: 'mA' });
    const f2 = data.shots.find((s) => s.id === 'f2');
    expect(f2).toMatchObject({ playerId: 'pG', matchId: 'mG' });
    expect(data.players.find((p) => p.id === 'pG')?.teamId).toBe('tG');
  });

  test('my fields win; missing ones are filled; positions are combined', () => {
    const p = data.players.find((x) => x.id === 'pA');
    expect(p).toMatchObject({ notes: 'my note', number: 9, positions: ['LB', 'CB'], situationNotes: { '6m Middle': 'low', 'Penalty throw': 'waits' } });
  });

  test('situation lists are combined (mine first, then their extra ones)', () => {
    expect(data.situations).toEqual([...DEFAULT_SITUATIONS, 'Penalty throw']);
  });

  test('keeps my active match and last backup', () => {
    expect(data.activeMatchId).toBe('mA');
    expect(data.lastBackupAt).toBe(111);
  });

  test('importing the same file twice adds nothing', () => {
    const again = mergeData(data, friend);
    expect(again.summary).toMatchObject({ teams: 0, players: 0, matches: 0, shots: 0, duplicateShots: 3 });
    expect(again.data).toEqual(data);
  });

  test('merged result is still a valid backup', () => {
    expect(validateBackup(buildBackup(data, 5)).ok).toBe(true);
  });
});
