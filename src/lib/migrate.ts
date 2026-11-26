import type { AppData } from '../types.ts';
import { DEFAULT_SITUATIONS } from '../types.ts';

/** v1 → v2 renames: the old single situations become their "Middle" variant. */
export const V1_RENAMES: Readonly<Record<string, string>> = {
  Breakthrough: 'Breakthrough Middle',
  '6m': '6m Middle',
};

/** v1 data had no `situations` list. Input is loosely typed because it comes from old storage/files. */
type V1Data = Omit<AppData, 'situations'> & { situations?: unknown };

export function migrateV1toV2(data: V1Data): AppData {
  const rename = (s: string) => V1_RENAMES[s] ?? s;
  return {
    ...data,
    situations: [...DEFAULT_SITUATIONS],
    shots: data.shots.map((s) => ({ ...s, situation: rename(s.situation) })),
    players: data.players.map((p) =>
      p.situationNotes
        ? { ...p, situationNotes: Object.fromEntries(Object.entries(p.situationNotes).map(([k, v]) => [rename(k), v])) }
        : p,
    ),
  };
}
