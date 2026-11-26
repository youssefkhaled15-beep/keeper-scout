import type { AppData, Player, Shot, Situation } from '../types.ts';

/** Set or clear (empty text) one situation note; drops the map when it becomes empty. */
export function withSituationNote(player: Player, situation: Situation, text: string): Player {
  const next = { ...player.situationNotes };
  if (text.trim() === '') delete next[situation];
  else next[situation] = text;
  return { ...player, situationNotes: Object.keys(next).length > 0 ? next : undefined };
}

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
    situations: src.situations,
    teams: src.teams,
    players: src.players,
    matches: src.matches,
    shots: src.shots,
    activeMatchId: src.activeMatchId,
    lastBackupAt: src.lastBackupAt,
  };
}

// ---- Situations (editable list) ----

const RESERVED = new Set(['all']);

export function cleanName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

/** Why a new/renamed situation name is not allowed, or null if fine. */
export function situationNameError(data: Pick<AppData, 'situations'>, name: string, except?: string): string | null {
  const n = cleanName(name);
  if (!n) return 'Name is empty.';
  if (n.length > 30) return 'Name is too long (max 30 characters).';
  if (RESERVED.has(n.toLowerCase())) return `"${n}" is reserved.`;
  const clash = data.situations.find((s) => s.toLowerCase() === n.toLowerCase() && s !== except);
  return clash ? `"${clash}" already exists.` : null;
}

export function situationUsage(data: Pick<AppData, 'shots' | 'players'>, name: string): { shots: number; notes: number } {
  return {
    shots: data.shots.filter((s) => s.situation === name).length,
    notes: data.players.filter((p) => p.situationNotes?.[name] !== undefined).length,
  };
}

export function addSituation(data: AppData, name: string): AppData | string {
  const err = situationNameError(data, name);
  return err ?? { ...data, situations: [...data.situations, cleanName(name)] };
}

/** Rename everywhere: the list, every shot and every per-situation note. */
export function renameSituation(data: AppData, from: string, to: string): AppData | string {
  const err = situationNameError(data, to, from);
  if (err) return err;
  const n = cleanName(to);
  if (n === from) return data;
  return {
    ...data,
    situations: data.situations.map((s) => (s === from ? n : s)),
    shots: data.shots.map((s) => (s.situation === from ? { ...s, situation: n } : s)),
    players: data.players.map((p) => {
      const notes = p.situationNotes;
      if (!notes || notes[from] === undefined) return p;
      const next: Record<string, string> = {};
      for (const [k, v] of Object.entries(notes)) next[k === from ? n : k] = v;
      return { ...p, situationNotes: next };
    }),
  };
}

/** Delete only when no shot or note uses it (nothing is ever silently lost). */
export function removeSituationIfUnused(data: AppData, name: string): AppData | string {
  const u = situationUsage(data, name);
  if (u.shots > 0 || u.notes > 0) return `"${name}" is used by ${u.shots} shots and ${u.notes} notes.`;
  if (data.situations.length <= 1) return 'At least one situation is needed.';
  return { ...data, situations: data.situations.filter((s) => s !== name) };
}

/** Move a situation one place up (-1) or down (+1) in the list. */
export function moveSituation(data: AppData, name: string, dir: -1 | 1): AppData {
  const i = data.situations.indexOf(name);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= data.situations.length) return data;
  const list = [...data.situations];
  [list[i], list[j]] = [list[j] as string, list[i] as string];
  return { ...data, situations: list };
}
