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

export interface SituationRow {
  situation: Situation;
  goals: number;
  saves: number;
}

/** Goals/saves per situation, canonical order, for every situation in `include` or with shots. */
export function situationOutcomes(shots: readonly Shot[], include: ReadonlySet<Situation> = new Set()): SituationRow[] {
  return SITUATIONS.map((situation) => {
    const c = countShots(shots.filter((s) => s.situation === situation));
    return { situation, goals: c.goals, saves: c.saves };
  }).filter((r) => r.goals + r.saves > 0 || include.has(r.situation));
}

export function newestFirst(shots: readonly Shot[]): Shot[] {
  return [...shots].sort((a, b) => b.createdAt - a.createdAt);
}

export function shotsForPlayers(shots: readonly Shot[], playerIds: ReadonlySet<string>): Shot[] {
  return shots.filter((s) => playerIds.has(s.playerId));
}
