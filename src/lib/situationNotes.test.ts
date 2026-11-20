import { expect, test } from 'vitest';
import type { AppData, Player, Shot } from '../types.ts';
import { EMPTY_DATA } from '../types.ts';
import { buildBackup, parseBackup } from './backup.ts';
import { withSituationNote } from './dataOps.ts';
import { situationOutcomes } from './stats.ts';

const p: Player = { id: 'p', teamId: 't', name: 'K', positions: [], createdAt: 1 };
const shot = (id: string, situation: Shot['situation'], outcome: Shot['outcome']): Shot =>
  ({ id, playerId: 'p', matchId: 'm', situation, zone: 'TL', outcome, createdAt: 1 });

test('set, update and clear a situation note', () => {
  const a = withSituationNote(p, '6m', 'low near post');
  expect(a.situationNotes).toEqual({ '6m': 'low near post' });
  const b = withSituationNote(a, 'Fastbreak', 'high');
  expect(b.situationNotes).toEqual({ '6m': 'low near post', Fastbreak: 'high' });
  expect(withSituationNote(withSituationNote(b, '6m', ''), 'Fastbreak', '  ').situationNotes).toBeUndefined();
});

test('goals/saves per situation, including note-only situations', () => {
  const shots = [shot('1', '6m', 'Goal'), shot('2', '6m', 'Saved'), shot('3', '6m', 'Goal'), shot('4', 'Fastbreak', 'Saved')];
  expect(situationOutcomes(shots, new Set(['7m']))).toEqual([
    { situation: '6m', goals: 2, saves: 1 },
    { situation: '7m', goals: 0, saves: 0 },
    { situation: 'Fastbreak', goals: 0, saves: 1 },
  ]);
});

test('backup keeps situation notes and rejects unknown situation keys', () => {
  const data: AppData = {
    ...EMPTY_DATA,
    teams: [{ id: 't', name: 'T', createdAt: 1 }],
    players: [{ ...p, situationNotes: { '6m': 'x' } }],
  };
  const ok = parseBackup(JSON.stringify(buildBackup(data, 5)));
  expect(ok.ok && ok.data.players[0]?.situationNotes).toEqual({ '6m': 'x' });
  const bad = { ...data, players: [{ ...p, situationNotes: { Corner: 'x' } }] } as unknown as AppData;
  expect(parseBackup(JSON.stringify(buildBackup(bad, 5))).ok).toBe(false);
});
