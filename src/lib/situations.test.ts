import { describe, expect, test } from 'vitest';
import type { AppData, Shot } from '../types.ts';
import { DEFAULT_SITUATIONS, EMPTY_DATA } from '../types.ts';
import { parseBackup } from './backup.ts';
import { addSituation, moveSituation, removeSituationIfUnused, renameSituation } from './dataOps.ts';
import { migrateV1toV2 } from './migrate.ts';

const shot = (id: string, situation: string): Shot =>
  ({ id, playerId: 'p', matchId: 'm', situation, zone: 'TL', outcome: 'Goal', createdAt: 1 });

const base: AppData = {
  ...EMPTY_DATA,
  teams: [{ id: 't', name: 'Ahly', createdAt: 1 }],
  players: [{ id: 'p', teamId: 't', name: 'K', positions: [], situationNotes: { Pivot: 'turns left' }, createdAt: 1 }],
  matches: [{ id: 'm', name: 'M', date: '2026-11-27', createdAt: 1 }],
  shots: [shot('a', 'Pivot'), shot('b', '7m')],
};

describe('v1 → v2 migration', () => {
  const v1 = {
    ...base,
    situations: undefined,
    shots: [shot('1', 'Breakthrough'), shot('2', '6m'), shot('3', '9m Left')],
    players: [{ ...base.players[0]!, situationNotes: { Breakthrough: 'b', '6m': 's', Pivot: 'p' } }],
  };

  test('Breakthrough → Breakthrough Middle, 6m → 6m Middle (shots and notes); others unchanged', () => {
    const v2 = migrateV1toV2(v1);
    expect(v2.situations).toEqual(DEFAULT_SITUATIONS);
    expect(v2.shots.map((s) => s.situation)).toEqual(['Breakthrough Middle', '6m Middle', '9m Left']);
    expect(v2.players[0]?.situationNotes).toEqual({ 'Breakthrough Middle': 'b', '6m Middle': 's', Pivot: 'p' });
  });

  test('old v1 backup files import and are converted', () => {
    const v1data: Partial<typeof v1> = { ...v1 };
    delete v1data.situations;
    const res = parseBackup(JSON.stringify({ app: 'keeper-scout', version: 1, exportedAt: 1, data: v1data }));
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.shots.map((s) => s.situation)).toEqual(['Breakthrough Middle', '6m Middle', '9m Left']);
      expect(res.data.situations).toEqual(DEFAULT_SITUATIONS);
    }
  });
});

describe('editable situation list', () => {
  test('add: appended; duplicates (any case), empty and "All" refused', () => {
    const r = addSituation(base, '  Penalty   throw ');
    expect(typeof r !== 'string' && r.situations.at(-1)).toBe('Penalty throw');
    expect(addSituation(base, 'pivot')).toMatch(/already exists/);
    expect(addSituation(base, '   ')).toMatch(/empty/);
    expect(addSituation(base, 'All')).toMatch(/reserved/);
  });

  test('rename updates list, shots and notes', () => {
    const r = renameSituation(base, 'Pivot', 'Pivot 6m');
    if (typeof r === 'string') throw new Error(r);
    expect(r.situations).toContain('Pivot 6m');
    expect(r.situations).not.toContain('Pivot');
    expect(r.shots.find((s) => s.id === 'a')?.situation).toBe('Pivot 6m');
    expect(r.players[0]?.situationNotes).toEqual({ 'Pivot 6m': 'turns left' });
    expect(renameSituation(base, 'Pivot', '7m')).toMatch(/already exists/);
  });

  test('delete only when unused', () => {
    expect(removeSituationIfUnused(base, 'Pivot')).toMatch(/used by 1 shots and 1 notes/);
    expect(removeSituationIfUnused(base, '7m')).toMatch(/used by 1 shots/);
    const r = removeSituationIfUnused(base, 'Right Wing');
    expect(typeof r !== 'string' && r.situations.includes('Right Wing')).toBe(false);
  });

  test('move up/down', () => {
    const r = moveSituation(base, 'Breakthrough Middle', -1);
    expect(r.situations.slice(0, 2)).toEqual(['Breakthrough Middle', 'Breakthrough Left']);
    expect(moveSituation(base, 'Breakthrough Left', -1)).toBe(base);
  });
});
