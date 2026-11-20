import { describe, expect, test } from 'vitest';
import type { Shot, Zone } from '../types.ts';
import { OUTCOMES, ZONES } from '../types.ts';
import { cellRect, DOT_R, GOAL, placeDots, shotPosition } from './chartGeometry.ts';
import { mulberry32 } from './prng.ts';
import { countShots } from './stats.ts';

function makeShots(n: number): Shot[] {
  const rnd = mulberry32(42);
  return Array.from({ length: n }, (_, i) => ({
    id: `shot-${i}`,
    playerId: 'p',
    matchId: 'm',
    situation: '9m Left',
    zone: ZONES[Math.floor(rnd() * ZONES.length)] as Zone,
    outcome: OUTCOMES[Math.floor(rnd() * 2)] ?? 'Goal',
    createdAt: i,
  }));
}

function insideCell(s: Shot, r: number) {
  const { x, y } = shotPosition(s, r);
  const c = cellRect(s.zone);
  return x - r >= c.x && x + r <= c.x + c.w && y - r >= c.y && y + r <= c.y + c.h;
}

describe('chart geometry', () => {
  test('0 shots → no dots, zero counters', () => {
    expect(placeDots([], DOT_R.full)).toEqual([]);
    expect(countShots([])).toEqual({ total: 0, goals: 0, saves: 0 });
  });

  test('1 shot → one dot inside its cell', () => {
    const [s] = makeShots(1);
    if (!s) throw new Error('no shot');
    expect(placeDots([s], DOT_R.full)).toHaveLength(1);
    expect(insideCell(s, DOT_R.full)).toBe(true);
  });

  test('200 shots → all inside their cells and the goal frame', () => {
    const shots = makeShots(200);
    for (const r of [DOT_R.full, DOT_R.mini]) {
      expect(shots.every((s) => insideCell(s, r))).toBe(true);
      for (const d of placeDots(shots, r)) {
        expect(d.x).toBeGreaterThan(GOAL.left);
        expect(d.x).toBeLessThan(GOAL.left + GOAL.width);
        expect(d.y).toBeGreaterThan(GOAL.top);
        expect(d.y).toBeLessThan(GOAL.top + GOAL.height);
      }
    }
    const c = countShots(shots);
    expect(c.goals + c.saves).toBe(200);
  });

  test('positions are stable for the same id', () => {
    const s = { id: 'abc', zone: 'MC' as const };
    expect(shotPosition(s, 7)).toEqual(shotPosition(s, 7));
  });

  test('camera view: keeper-left zones are drawn on the screen right', () => {
    expect(cellRect('TL').x).toBeGreaterThan(cellRect('TR').x);
    expect(cellRect('BL').x).toBe(GOAL.left + (2 * GOAL.width) / 3);
    expect(cellRect('MR').x).toBe(GOAL.left);
    expect(cellRect('TC').y).toBeLessThan(cellRect('BC').y);
  });

  test('goals are drawn after saves', () => {
    const dots = placeDots(makeShots(50), DOT_R.full);
    const firstGoal = dots.findIndex((d) => d.goal);
    expect(dots.slice(firstGoal).every((d) => d.goal)).toBe(true);
  });
});
