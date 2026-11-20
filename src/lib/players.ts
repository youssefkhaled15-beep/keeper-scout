import type { Player, Team } from '../types.ts';

/** Sort by shirt number (numbered first), then name. */
export function comparePlayers(a: Player, b: Player): number {
  const an = a.number ?? Number.POSITIVE_INFINITY;
  const bn = b.number ?? Number.POSITIVE_INFINITY;
  if (an !== bn) return an - bn;
  return a.name.localeCompare(b.name);
}

export interface TeamGroup {
  team: Team;
  players: Player[];
}

/** Teams sorted by name, each with its players sorted. */
export function groupPlayersByTeam(teams: readonly Team[], players: readonly Player[]): TeamGroup[] {
  return [...teams]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((team) => ({
      team,
      players: players.filter((p) => p.teamId === team.id).sort(comparePlayers),
    }));
}

/** Case-insensitive match on name, number or team name. */
export function matchesQuery(player: Player, teamName: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    player.name.toLowerCase().includes(q) ||
    teamName.toLowerCase().includes(q) ||
    (player.number !== undefined && String(player.number) === q.replace(/^#/, ''))
  );
}
