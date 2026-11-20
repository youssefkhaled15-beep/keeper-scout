import type { Shot, Situation } from '../types.ts';
import { SITUATIONS } from '../types.ts';

export type SituationFilter = Situation | 'All';

export function filterShots(shots: readonly Shot[], filter: SituationFilter): Shot[] {
  return filter === 'All' ? [...shots] : shots.filter((s) => s.situation === filter);
}

export interface Counts {
  total: number;
  goals: number;
  saves: number;
}

export function countShots(shots: readonly Shot[]): Counts {
  const goals = shots.filter((s) => s.outcome === 'Goal').length;
  return { total: shots.length, goals, saves: shots.length - goals };
}

/** Non-zero situations, in canonical order. */
export function situationBreakdown(shots: readonly Shot[]): { situation: Situation; count: number }[] {
  return SITUATIONS.map((situation) => ({
    situation,
    count: shots.filter((s) => s.situation === situation).length,
  })).filter((r) => r.count > 0);
}

export function newestFirst(shots: readonly Shot[]): Shot[] {
  return [...shots].sort((a, b) => b.createdAt - a.createdAt);
}

export function shotsForPlayers(shots: readonly Shot[], playerIds: ReadonlySet<string>): Shot[] {
  return shots.filter((s) => playerIds.has(s.playerId));
}
