import type { Zone } from '../types.ts';

/** Human labels — keeper's point of view. */
export const ZONE_LABEL: Record<Zone, string> = {
  TL: 'Top-Left',
  TC: 'Top-Center',
  TR: 'Top-Right',
  ML: 'Middle-Left',
  MC: 'Middle-Center',
  MR: 'Middle-Right',
  BL: 'Bottom-Left',
  BC: 'Bottom-Center',
  BR: 'Bottom-Right',
};

const ROW: Record<string, number> = { T: 0, M: 1, B: 2 };
const COL: Record<string, number> = { L: 0, C: 1, R: 2 };

/** Row (0 = top) and column (0 = keeper's LEFT) in keeper POV. */
export function zoneRowCol(zone: Zone): { row: number; col: number } {
  return { row: ROW[zone.charAt(0)] ?? 0, col: COL[zone.charAt(1)] ?? 0 };
}

/**
 * Screen column when drawn from the CAMERA / shooter side (decided Q1).
 * The keeper's left appears on the screen's right, so columns are mirrored.
 */
export function screenCol(zone: Zone): number {
  return 2 - zoneRowCol(zone).col;
}

/** Zones laid out as they appear on screen (camera view), row by row. */
export const SCREEN_GRID: readonly (readonly Zone[])[] = [
  ['TR', 'TC', 'TL'],
  ['MR', 'MC', 'ML'],
  ['BR', 'BC', 'BL'],
];
