/** Built-in situations. The live list is AppData.situations (editable in Settings). */
export const DEFAULT_SITUATIONS: readonly string[] = [
  'Breakthrough Left',
  'Breakthrough Middle',
  'Breakthrough Right',
  '6m Left',
  '6m Middle',
  '6m Right',
  '9m Left',
  '9m Middle',
  '9m Right',
  '7m',
  'Left Wing',
  'Right Wing',
  'Pivot',
  'Fastbreak',
];
/** A situation name from AppData.situations. */
export type Situation = string;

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
  situationNotes?: Record<Situation, string>;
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
  /** Ordered situation list (built-ins + user-added). */
  situations: Situation[];
  teams: Team[];
  players: Player[];
  matches: Match[];
  shots: Shot[];
  activeMatchId: string | null;
  lastBackupAt: number | null;
}

/** v2: situations became an editable list; Breakthrough/6m split into Left/Middle/Right. */
export const SCHEMA_VERSION = 2;

export const EMPTY_DATA: AppData = {
  situations: [...DEFAULT_SITUATIONS],
  teams: [],
  players: [],
  matches: [],
  shots: [],
  activeMatchId: null,
  lastBackupAt: null,
};
