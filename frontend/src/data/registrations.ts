import { eventRegistrations, type RegisteredTeam } from './examples';
import type { Team } from './types';

/** Registered teams and people of an event, including the changes made to the example teams. */
export function registrationsOf(hackathonId: string, ownTeams: Team[]) {
  const { total, confirmed, teams, people } = eventRegistrations[hackathonId] ?? { total: 0, confirmed: 0, teams: [], people: [] };
  const own = ownTeams
    .filter((team) => team.hackathonId === hackathonId)
    .map((team): RegisteredTeam => ({ name: team.name, members: team.members.map(({ name }) => name), confirmed: team.confirmed, project: team.submission?.title ?? null }));
  const inTeams = new Set(own.flatMap(({ members }) => members));
  return {
    total: total + own.length,
    confirmed: confirmed + own.filter((team) => team.confirmed).length,
    teams: [...own, ...teams],
    withoutTeam: people.filter(({ name }) => !inTeams.has(name)),
  };
}
