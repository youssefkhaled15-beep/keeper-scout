import type { AppData, Match, Player, Position, Team } from '../types.ts';
import { POSITIONS } from '../types.ts';

export interface MergeSummary {
  teams: number;
  players: number;
  matches: number;
  shots: number;
  /** Shots already present (same id): skipped, so importing the same file twice adds nothing. */
  duplicateShots: number;
}

const key = (s: string) => s.trim().toLowerCase();

/** Fill only what `mine` is missing; never overwrite my own data. */
function mergePlayer(mine: Player, theirs: Player): Player {
  const positions = POSITIONS.filter((p: Position) => mine.positions.includes(p) || theirs.positions.includes(p));
  const situationNotes = { ...theirs.situationNotes, ...mine.situationNotes };
  return {
    ...mine,
    number: mine.number ?? theirs.number,
    positions,
    photoDataUrl: mine.photoDataUrl ?? theirs.photoDataUrl,
    notes: mine.notes ?? theirs.notes,
    situationNotes: Object.keys(situationNotes).length > 0 ? situationNotes : undefined,
  };
}

/**
 * Merge a friend's backup into my data. Records match by id first, then by name
 * (team name; player name within the team; match name + date). Shots match by id only.
 * My active match and last-backup time are kept.
 */
export function mergeData(mine: AppData, theirs: AppData): { data: AppData; summary: MergeSummary } {
  const summary: MergeSummary = { teams: 0, players: 0, matches: 0, shots: 0, duplicateShots: 0 };

  const teams: Team[] = [...mine.teams];
  const teamMap = new Map<string, string>();
  for (const t of theirs.teams) {
    const hit = teams.find((x) => x.id === t.id) ?? teams.find((x) => key(x.name) === key(t.name));
    if (hit) teamMap.set(t.id, hit.id);
    else {
      teams.push(t);
      teamMap.set(t.id, t.id);
      summary.teams++;
    }
  }

  const players: Player[] = [...mine.players];
  const playerMap = new Map<string, string>();
  for (const p of theirs.players) {
    const teamId = teamMap.get(p.teamId) ?? p.teamId;
    const idx = players.findIndex(
      (x) => x.id === p.id || (x.teamId === teamId && key(x.name) === key(p.name)),
    );
    const hit = players[idx];
    if (hit) {
      players[idx] = mergePlayer(hit, p);
      playerMap.set(p.id, hit.id);
    } else {
      players.push({ ...p, teamId });
      playerMap.set(p.id, p.id);
      summary.players++;
    }
  }

  const matches: Match[] = [...mine.matches];
  const matchMap = new Map<string, string>();
  for (const m of theirs.matches) {
    const hit = matches.find((x) => x.id === m.id) ?? matches.find((x) => key(x.name) === key(m.name) && x.date === m.date);
    if (hit) matchMap.set(m.id, hit.id);
    else {
      matches.push(m);
      matchMap.set(m.id, m.id);
      summary.matches++;
    }
  }

  const shots = [...mine.shots];
  const shotIds = new Set(shots.map((s) => s.id));
  for (const s of theirs.shots) {
    if (shotIds.has(s.id)) {
      summary.duplicateShots++;
      continue;
    }
    shots.push({ ...s, playerId: playerMap.get(s.playerId) ?? s.playerId, matchId: matchMap.get(s.matchId) ?? s.matchId });
    shotIds.add(s.id);
    summary.shots++;
  }

  return {
    data: {
      // Union of situation lists: mine first (my order), then any of theirs I don't have.
      situations: [...mine.situations, ...theirs.situations.filter((s) => !mine.situations.includes(s))],
      teams,
      players,
      matches,
      shots,
      activeMatchId: mine.activeMatchId,
      lastBackupAt: mine.lastBackupAt,
    },
    summary,
  };
}
