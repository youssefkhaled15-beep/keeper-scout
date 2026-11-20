import type { AppData, Shot } from '../types.ts';

/** Remove a player and every shot they took. */
export function removePlayerCascade(data: AppData, playerId: string): AppData {
  return {
    ...data,
    players: data.players.filter((p) => p.id !== playerId),
    shots: data.shots.filter((s) => s.playerId !== playerId),
  };
}

export function matchShotCount(data: Pick<AppData, 'shots'>, matchId: string): number {
  return data.shots.filter((s) => s.matchId === matchId).length;
}

/** A match can only be removed if no shot references it. Returns null if blocked. */
export function removeMatchIfEmpty(data: AppData, matchId: string): AppData | null {
  if (matchShotCount(data, matchId) > 0) return null;
  return {
    ...data,
    matches: data.matches.filter((m) => m.id !== matchId),
    activeMatchId: data.activeMatchId === matchId ? null : data.activeMatchId,
  };
}

/** Re-insert a previously deleted shot (undo). No-op if its player is gone or it already exists. */
export function restoreShot(data: AppData, shot: Shot): AppData {
  const playerExists = data.players.some((p) => p.id === shot.playerId);
  const already = data.shots.some((s) => s.id === shot.id);
  if (!playerExists || already) return data;
  return { ...data, shots: [...data.shots, shot] };
}

/** Pick only the persisted fields from a larger object (e.g. the store). */
export function pickData(src: AppData): AppData {
  return {
    teams: src.teams,
    players: src.players,
    matches: src.matches,
    shots: src.shots,
    activeMatchId: src.activeMatchId,
    lastBackupAt: src.lastBackupAt,
  };
}
