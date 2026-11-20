import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AppData, Match, Player, Shot, Situation, Team } from '../types.ts';
import { EMPTY_DATA, SCHEMA_VERSION } from '../types.ts';
import { newId } from '../lib/ids.ts';
import { pickData, removeMatchIfEmpty, removePlayerCascade, restoreShot, withSituationNote } from '../lib/dataOps.ts';
import { safeLocalStorage } from '../lib/persistStorage.ts';

export const STORAGE_KEY = 'keeper-scout';

export type PlayerInput = Omit<Player, 'id' | 'createdAt'>;
export type PlayerPatch = Partial<PlayerInput>;
export type MatchInput = Omit<Match, 'id' | 'createdAt'>;
export type ShotInput = Omit<Shot, 'id' | 'createdAt'>;
export type ShotPatch = Partial<Omit<Shot, 'id' | 'createdAt' | 'playerId'>>;

interface Actions {
  addTeam: (name: string) => Team;
  renameTeam: (id: string, name: string) => void;
  addPlayer: (input: PlayerInput) => Player;
  updatePlayer: (id: string, patch: PlayerPatch) => void;
  deletePlayer: (id: string) => void;
  setSituationNote: (playerId: string, situation: Situation, text: string) => void;
  addMatch: (input: MatchInput) => Match;
  updateMatch: (id: string, patch: Partial<MatchInput>) => void;
  /** Returns false when the match still has shots. */
  deleteMatch: (id: string) => boolean;
  setActiveMatch: (id: string | null) => void;
  addShot: (input: ShotInput) => Shot;
  updateShot: (id: string, patch: ShotPatch) => void;
  /** Returns the removed shot so it can be restored (undo). */
  deleteShot: (id: string) => Shot | undefined;
  restoreShot: (shot: Shot) => void;
  markBackedUp: (ts: number) => void;
  replaceAll: (data: AppData) => void;
  clearAll: () => void;
}

export type StoreState = AppData & Actions;

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      ...EMPTY_DATA,

      addTeam: (name) => {
        const team: Team = { id: newId(), name: name.trim(), createdAt: Date.now() };
        set((s) => ({ teams: [...s.teams, team] }));
        return team;
      },
      renameTeam: (id, name) =>
        set((s) => ({ teams: s.teams.map((t) => (t.id === id ? { ...t, name: name.trim() } : t)) })),

      addPlayer: (input) => {
        const player: Player = { ...input, id: newId(), createdAt: Date.now() };
        set((s) => ({ players: [...s.players, player] }));
        return player;
      },
      updatePlayer: (id, patch) =>
        set((s) => ({ players: s.players.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
      deletePlayer: (id) => set((s) => removePlayerCascade(pickData(s), id)),
      setSituationNote: (playerId, situation, text) =>
        set((s) => ({ players: s.players.map((p) => (p.id === playerId ? withSituationNote(p, situation, text) : p)) })),

      addMatch: (input) => {
        const match: Match = { ...input, name: input.name.trim(), id: newId(), createdAt: Date.now() };
        set((s) => ({ matches: [...s.matches, match] }));
        return match;
      },
      updateMatch: (id, patch) =>
        set((s) => ({ matches: s.matches.map((m) => (m.id === id ? { ...m, ...patch } : m)) })),
      deleteMatch: (id) => {
        const next = removeMatchIfEmpty(pickData(get()), id);
        if (!next) return false;
        set(next);
        return true;
      },
      setActiveMatch: (id) => set({ activeMatchId: id }),

      addShot: (input) => {
        const shot: Shot = { ...input, id: newId(), createdAt: Date.now() };
        set((s) => ({ shots: [...s.shots, shot] }));
        return shot;
      },
      updateShot: (id, patch) =>
        set((s) => ({ shots: s.shots.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      deleteShot: (id) => {
        const shot = get().shots.find((s) => s.id === id);
        if (shot) set((s) => ({ shots: s.shots.filter((x) => x.id !== id) }));
        return shot;
      },
      restoreShot: (shot) => set((s) => restoreShot(pickData(s), shot)),

      markBackedUp: (ts) => set({ lastBackupAt: ts }),
      replaceAll: (data) => set(pickData(data)),
      clearAll: () => set({ ...EMPTY_DATA }),
    }),
    {
      name: STORAGE_KEY,
      version: SCHEMA_VERSION,
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (s): AppData => pickData(s),
      // Only schema v1 exists so far; future versions add steps here.
      migrate: (persisted) => persisted as AppData,
    },
  ),
);
