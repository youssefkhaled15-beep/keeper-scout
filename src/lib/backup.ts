import type { AppData, Match, Player, Shot, Team } from '../types.ts';
import { OUTCOMES, POSITIONS, SCHEMA_VERSION, ZONES } from '../types.ts';
import { toISODate } from './date.ts';
import { migrateV1toV2 } from './migrate.ts';

export const BACKUP_APP = 'keeper-scout';

export interface BackupFile {
  app: typeof BACKUP_APP;
  version: number;
  exportedAt: number;
  data: AppData;
}

/**
 * Build a backup. lastBackupAt inside the file is set to `now`, matching what the store
 * records after export, so export → clear → import restores an identical state.
 */
export function buildBackup(data: AppData, now: number): BackupFile {
  return { app: BACKUP_APP, version: SCHEMA_VERSION, exportedAt: now, data: { ...data, lastBackupAt: now } };
}

export function backupFilename(d: Date): string {
  return `keeper-scout-backup-${toISODate(d)}.json`;
}

export type ValidateResult = { ok: true; data: AppData } | { ok: false; error: string };

type Rec = Record<string, unknown>;
const isRec = (v: unknown): v is Rec => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string';
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const optStr = (v: unknown) => v === undefined || isStr(v);
const oneOf = <T extends string>(list: readonly T[], v: unknown): v is T => isStr(v) && (list as readonly string[]).includes(v);

function isTeam(v: unknown): v is Team {
  return isRec(v) && isStr(v.id) && isStr(v.name) && isNum(v.createdAt);
}
function isPlayer(v: unknown): v is Player {
  return (
    isRec(v) && isStr(v.id) && isStr(v.teamId) && isStr(v.name) && isNum(v.createdAt) &&
    (v.number === undefined || isNum(v.number)) &&
    Array.isArray(v.positions) && v.positions.every((p) => oneOf(POSITIONS, p)) &&
    (v.photoDataUrl === undefined || (isStr(v.photoDataUrl) && v.photoDataUrl.startsWith('data:image/'))) &&
    optStr(v.notes) &&
    (v.situationNotes === undefined ||
      (isRec(v.situationNotes) &&
        Object.entries(v.situationNotes).every(([k, n]) => k !== '' && isStr(n))))
  );
}
function isMatch(v: unknown): v is Match {
  return isRec(v) && isStr(v.id) && isStr(v.name) && isStr(v.date) && /^\d{4}-\d{2}-\d{2}$/.test(v.date) && isNum(v.createdAt);
}
function isShot(v: unknown): v is Shot {
  return (
    isRec(v) && isStr(v.id) && isStr(v.playerId) && isStr(v.matchId) && isNum(v.createdAt) &&
    isStr(v.situation) && v.situation !== '' && oneOf(ZONES, v.zone) && oneOf(OUTCOMES, v.outcome) && optStr(v.notes)
  );
}

function checkList<T>(v: unknown, guard: (x: unknown) => x is T, name: string): T[] | string {
  if (!Array.isArray(v)) return `"${name}" is missing.`;
  const bad = v.findIndex((x) => !guard(x));
  return bad === -1 ? (v as T[]) : `${name} #${bad + 1} is invalid.`;
}

/** Strict structural + referential validation of an imported backup. */
export function validateBackup(json: unknown): ValidateResult {
  const fail = (error: string): ValidateResult => ({ ok: false, error });
  if (!isRec(json) || json.app !== BACKUP_APP) return fail('This is not a Keeper Scout backup file.');
  const version = json.version;
  if (version !== 1 && version !== SCHEMA_VERSION) return fail(`Unsupported backup version: ${String(version)}.`);
  const d = json.data;
  if (!isRec(d)) return fail('Backup has no data.');

  const teams = checkList(d.teams, isTeam, 'teams');
  if (isStr(teams)) return fail(teams);
  const players = checkList(d.players, isPlayer, 'players');
  if (isStr(players)) return fail(players);
  const matches = checkList(d.matches, isMatch, 'matches');
  if (isStr(matches)) return fail(matches);
  const shots = checkList(d.shots, isShot, 'shots');
  if (isStr(shots)) return fail(shots);
  if (!(d.activeMatchId === null || isStr(d.activeMatchId))) return fail('activeMatchId is invalid.');
  if (!(d.lastBackupAt === null || isNum(d.lastBackupAt))) return fail('lastBackupAt is invalid.');

  const teamIds = new Set(teams.map((t) => t.id));
  const playerIds = new Set(players.map((p) => p.id));
  const matchIds = new Set(matches.map((m) => m.id));
  if (players.some((p) => !teamIds.has(p.teamId))) return fail('A player belongs to a missing team.');
  if (shots.some((s) => !playerIds.has(s.playerId))) return fail('A shot belongs to a missing player.');
  if (shots.some((s) => !matchIds.has(s.matchId))) return fail('A shot belongs to a missing match.');
  const activeMatchId = isStr(d.activeMatchId) && matchIds.has(d.activeMatchId) ? d.activeMatchId : null;
  const base = { teams, players, matches, shots, activeMatchId, lastBackupAt: d.lastBackupAt };

  // v1 files (before editable situations) are converted: Breakthrough/6m → "… Middle".
  if (version === 1) return { ok: true, data: migrateV1toV2(base) };

  const situations = d.situations;
  if (!Array.isArray(situations) || situations.length === 0 || !situations.every((s) => isStr(s) && s.trim() !== ''))
    return fail('Situation list is missing or invalid.');
  const known = new Set(situations as string[]);
  if (known.size !== situations.length) return fail('Situation list has duplicates.');
  if (shots.some((s) => !known.has(s.situation))) return fail('A shot uses a situation that is not in the list.');
  if (players.some((p) => Object.keys(p.situationNotes ?? {}).some((k) => !known.has(k))))
    return fail('A note uses a situation that is not in the list.');
  return { ok: true, data: { ...base, situations: situations as string[] } };
}

/** Parse file text; never throws. */
export function parseBackup(text: string): ValidateResult {
  try {
    return validateBackup(JSON.parse(text));
  } catch {
    return { ok: false, error: 'The file is not valid JSON.' };
  }
}
