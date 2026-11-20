export const SITUATIONS = [
  'Breakthrough',
  '6m',
  '9m Left',
  '9m Middle',
  '9m Right',
  '7m',
  'Left Wing',
  'Right Wing',
  'Pivot',
  'Fastbreak',
] as const;
export type Situation = (typeof SITUATIONS)[number];

/** Zone codes are named from the KEEPER's point of view. */
export const ZONES = ['TL', 'TC', 'TR', 'ML', 'MC', 'MR', 'BL', 'BC', 'BR'] as const;
export type Zone = (typeof ZONES)[number];

export const OUTCOMES = ['Goal', 'Saved'] as const;
export type Outcome = (typeof OUTCOMES)[number];

export const POSITIONS = ['LW', 'LB', 'CB', 'RB', 'RW', 'P'] as const;
export type Position = (typeof POSITIONS)[number];

export interface Team {
  id: string;
  name: string;
  createdAt: number;
}

export interface Player {
  id: string;
  teamId: string;
  name: string;
  number?: number;
  positions: Position[];
  photoDataUrl?: string;
  notes?: string;
  /** Free-text note per situation, written on Match Prep. Missing key = no note. */
  situationNotes?: Partial<Record<Situation, string>>;
  createdAt: number;
}

export interface Match {
  id: string;
  name: string;
  /** Local calendar date, YYYY-MM-DD. */
  date: string;
  createdAt: number;
}

export interface Shot {
  id: string;
  playerId: string;
  matchId: string;
  situation: Situation;
  zone: Zone;
  outcome: Outcome;
  notes?: string;
  createdAt: number;
}

/** Everything that is persisted, exported and imported. */
export interface AppData {
  teams: Team[];
  players: Player[];
  matches: Match[];
  shots: Shot[];
  activeMatchId: string | null;
  lastBackupAt: number | null;
}

export const SCHEMA_VERSION = 1;

export const EMPTY_DATA: AppData = {
  teams: [],
  players: [],
  matches: [],
  shots: [],
  activeMatchId: null,
  lastBackupAt: null,
};
