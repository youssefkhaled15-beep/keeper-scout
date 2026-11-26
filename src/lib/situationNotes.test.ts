import { expect, test } from 'vitest';
import type { AppData, Player, Shot } from '../types.ts';
import { DEFAULT_SITUATIONS, EMPTY_DATA } from '../types.ts';
import { buildBackup, parseBackup } from './backup.ts';
import { withSituationNote } from './dataOps.ts';
import { situationOutcomes } from './stats.ts';

const p: Player = { id: 'p', teamId: 't', name: 'K', positions: [], createdAt: 1 };
const shot = (id: string, situation: string, outcome: Shot['outcome']): Shot =>
  ({ id, playerId: 'p', matchId: 'm', situation, zone: 'TL', outcome, createdAt: 1 });

test('set, update and clear a situation note', () => {
  const a = withSituationNote(p, '6m Left', 'low near post');
  expect(a.situationNotes).toEqual({ '6m Left': 'low near post' });
  const b = withSituationNote(a, 'Fastbreak', 'high');
  expect(b.situationNotes).toEqual({ '6m Left': 'low near post', Fastbreak: 'high' });
  expect(withSituationNote(withSituationNote(b, '6m Left', ''), 'Fastbreak', '  ').situationNotes).toBeUndefined();
});

test('goals/saves per situation in list order, including note-only situations', () => {
  const shots = [shot('1', '6m Left', 'Goal'), shot('2', '6m Left', 'Saved'), shot('3', '6m Left', 'Goal'), shot('4', 'Fastbreak', 'Saved')];
  expect(situationOutcomes(DEFAULT_SITUATIONS, shots, new Set(['7m']))).toEqual([
    { situation: '6m Left', goals: 2, saves: 1 },
    { situation: '7m', goals: 0, saves: 0 },
    { situation: 'Fastbreak', goals: 0, saves: 1 },
  ]);
});

test('backup keeps situation notes and rejects situations not in the list', () => {
  const data: AppData = {
    ...EMPTY_DATA,
    teams: [{ id: 't', name: 'T', createdAt: 1 }],
    players: [{ ...p, situationNotes: { '6m Left': 'x' } }],
  };
  const ok = parseBackup(JSON.stringify(buildBackup(data, 5)));
  expect(ok.ok && ok.data.players[0]?.situationNotes).toEqual({ '6m Left': 'x' });
  const bad = { ...data, players: [{ ...p, situationNotes: { Corner: 'x' } }] };
  expect(parseBackup(JSON.stringify(buildBackup(bad, 5))).ok).toBe(false);
});
