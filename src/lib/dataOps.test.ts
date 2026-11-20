import { describe, expect, test } from 'vitest';
import type { AppData, Shot } from '../types.ts';
import { EMPTY_DATA } from '../types.ts';
import { matchShotCount, removeMatchIfEmpty, removePlayerCascade, restoreShot } from './dataOps.ts';

const shot = (id: string, playerId: string, matchId = 'm1'): Shot => ({
  id,
  playerId,
  matchId,
  situation: '7m',
  zone: 'TL',
  outcome: 'Goal',
  createdAt: 1,
});

const data: AppData = {
  ...EMPTY_DATA,
  teams: [{ id: 't1', name: 'A', createdAt: 1 }],
  players: [
    { id: 'p1', teamId: 't1', name: 'One', positions: ['LB'], createdAt: 1 },
    { id: 'p2', teamId: 't1', name: 'Two', positions: ['P', 'CB'], createdAt: 1 },
  ],
  matches: [
    { id: 'm1', name: 'M1', date: '2026-10-01', createdAt: 1 },
    { id: 'm2', name: 'M2', date: '2026-10-08', createdAt: 1 },
  ],
  shots: [shot('s1', 'p1'), shot('s2', 'p2'), shot('s3', 'p1')],
  activeMatchId: 'm2',
};

describe('dataOps', () => {
  test('deleting a player removes only their shots', () => {
    const next = removePlayerCascade(data, 'p1');
    expect(next.players.map((p) => p.id)).toEqual(['p2']);
    expect(next.shots.map((s) => s.id)).toEqual(['s2']);
  });

  test('match with shots cannot be deleted', () => {
    expect(matchShotCount(data, 'm1')).toBe(3);
    expect(removeMatchIfEmpty(data, 'm1')).toBeNull();
  });

  test('empty match is deleted and clears active match', () => {
    const next = removeMatchIfEmpty(data, 'm2');
    expect(next?.matches.map((m) => m.id)).toEqual(['m1']);
    expect(next?.activeMatchId).toBeNull();
  });

  test('restoreShot re-inserts with the same id, once', () => {
    const removed = { ...data, shots: data.shots.filter((s) => s.id !== 's2') };
    const restored = restoreShot(removed, shot('s2', 'p2'));
    expect(restored.shots.map((s) => s.id)).toContain('s2');
    expect(restoreShot(restored, shot('s2', 'p2')).shots).toHaveLength(3);
  });

  test('restoreShot is a no-op if the player was deleted', () => {
    const noP2 = removePlayerCascade(data, 'p2');
    expect(restoreShot(noP2, shot('s2', 'p2'))).toBe(noP2);
  });
});
