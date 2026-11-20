import type { Shot, Zone } from '../types.ts';
import { seededRandom } from './prng.ts';
import { zoneRowCol, screenCol } from './zones.ts';

/** SVG coordinate system. Goal interior is 3:2 like a handball goal (3m × 2m). */
export const VIEW = { width: 360, height: 245 } as const;
export const GOAL = { left: 30, top: 30, width: 300, height: 200 } as const;
export const GROUND_Y = GOAL.top + GOAL.height;
export const POST = 9;

export const DOT_R = { full: 6, mini: 6 } as const;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** On-screen rectangle of a zone cell (camera view). */
export function cellRect(zone: Zone): Rect {
  const w = GOAL.width / 3;
  const h = GOAL.height / 3;
  return {
    x: GOAL.left + screenCol(zone) * w,
    y: GOAL.top + zoneRowCol(zone).row * h,
    w,
    h,
  };
}

/**
 * Deterministic dot position for a shot: inside its zone cell, jittered by a PRNG
 * seeded with shot.id. Same shot → same spot on every render, reload and device.
 */
export function shotPosition(shot: Pick<Shot, 'id' | 'zone'>, dotR: number): { x: number; y: number } {
  const cell = cellRect(shot.zone);
  const pad = dotR + 2;
  const rnd = seededRandom(shot.id);
  return {
    x: cell.x + pad + rnd() * (cell.w - 2 * pad),
    y: cell.y + pad + rnd() * (cell.h - 2 * pad),
  };
}

export interface PlacedDot {
  id: string;
  x: number;
  y: number;
  goal: boolean;
}

/** Saves first, goals last so yellow dots render on top (as in the reference image). */
export function placeDots(shots: readonly Shot[], dotR: number): PlacedDot[] {
  const placed = shots.map((s) => ({ id: s.id, goal: s.outcome === 'Goal', ...shotPosition(s, dotR) }));
  return [...placed.filter((d) => !d.goal), ...placed.filter((d) => d.goal)];
}
