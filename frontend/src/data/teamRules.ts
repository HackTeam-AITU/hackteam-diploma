import { currentUserId, hackathons } from './examples';
import type { Invitation, JoinRequest, RoleCode, Team, TeamAd, TeamMember } from './types';

export const hackathonOf = ({ hackathonId }: Pick<Team, 'hackathonId'>) => hackathons.find(({ id }) => id === hackathonId)!;

export const leaderOf = ({ members }: TeamAd) => members.find(({ leader }) => leader)!;

export const isLed = (team: TeamAd) => leaderOf(team).id === currentUserId;

export const firstName = (name: string) => name.split(' ')[0];

/** The Trial Sprint goes on until the current user decides to join. */
export const inTrialSprint = ({ trial }: Team) => trial !== null && trial.decision !== 'JOIN';

/** "Alex, Sam and Taylor" */
export const nameList = (people: { name: string }[]) => new Intl.ListFormat('en-GB').format(people.map(({ name }) => firstName(name)));

const pendingFor = (team: Team, invitations: Invitation[]) => invitations.filter(({ teamId, status }) => teamId === team.id && status === 'PENDING');

/** An invitation holds a place until it is answered or cancelled, so a team never invites more people than it can take. */
export const freePlaces = (team: Team, invitations: Invitation[]) =>
  Math.max(0, hackathonOf(team).maxTeamSize - team.members.length - pendingFor(team, invitations).length);

/** Why the current user cannot invite anybody now, or `null`. */
export function inviteObstacle(team: Team, invitations: Invitation[]) {
  if (!isLed(team)) return `Only ${firstName(leaderOf(team).name)}, the team leader, can invite people to ${team.name}.`;
  if (freePlaces(team, invitations) > 0) return null;
  const pending = pendingFor(team, invitations);
  return pending.length > 0
    ? `The last free place is held for ${nameList(pending.map(({ personName }) => ({ name: personName })))}. Cancel that invitation to free it.`
    : `${team.name} has no free places.`;
}

/** What already connects this person with the team. */
export function relationTo(personId: string, team: Team, invitations: Invitation[], requests: JoinRequest[]) {
  const member = team.members.find(({ id }) => id === personId);
  if (member) return member.inTrial ? 'TRIAL' : 'MEMBER';
  if (pendingFor(team, invitations).some((invitation) => invitation.personId === personId)) return 'INVITED';
  return requests.some((request) => request.teamId === team.id && request.personId === personId && request.status === 'PENDING') ? 'ASKED' : null;
}

interface NewInvitation extends Pick<Invitation, 'kind' | 'role' | 'message' | 'expiresAt'> {
  team: Team;
  person: { id: string; name: string };
}

/** A new invitation replaces an answered one, so nobody gets two from the same team. */
export function withInvitation(invitations: Invitation[], { team, person, ...details }: NewInvitation): Invitation[] {
  const invitation: Invitation = {
    ...details,
    id: `sent-${team.id}-${person.id}`,
    teamId: team.id,
    personId: person.id,
    personName: person.name,
    hackathonId: team.hackathonId,
    status: 'PENDING',
  };
  return [invitation, ...invitations.filter(({ teamId, personId }) => teamId !== team.id || personId !== person.id)];
}

/** The current user as a member of a team. */
export const ownMembership = (name: string, role: RoleCode, leader: boolean): TeamMember => ({ id: currentUserId, name, role, email: 'alex@example.com', leader, inTrial: false });

/** A team is confirmed while it has enough members. People in a Trial Sprint are not members yet. */
export const withStatus = (team: Team): Team => ({ ...team, confirmed: team.members.filter(({ inTrial }) => !inTrial).length >= hackathonOf(team).minTeamSize });

export const newTeam = (team: TeamAd): Team => withStatus({ ...team, project: null, confirmed: false, agreement: [], tasks: [], submission: null, trial: null });

export function withMember(team: Team, member: TeamMember): Team {
  const members = [...team.members, member];
  const filled = team.openRoles.findIndex(({ role }) => role === member.role);
  const openRoles = team.openRoles.filter((_, index) => index !== filled).slice(0, hackathonOf(team).maxTeamSize - members.length);
  return withStatus({ ...team, members, openRoles });
}

/** Unfinished tasks go to the leader. */
export function withoutMember(team: Team, memberId: string): Team {
  const removed = team.members.find(({ id }) => id === memberId)!;
  const members = team.members.filter(({ id }) => id !== memberId);
  const leader = leaderOf({ ...team, members }).name;
  const handOver = (tasks: Team['tasks']) => tasks.map((task) => (task.assignee === removed.name && task.status !== 'DONE' ? { ...task, assignee: leader } : task));
  const trialGoesOn = !removed.inTrial || members.some(({ inTrial }) => inTrial);
  return withStatus({
    ...team,
    members,
    tasks: handOver(team.tasks),
    trial: team.trial && trialGoesOn ? { ...team.trial, tasks: handOver(team.trial.tasks) } : null,
  });
}

export const withLeader = (team: Team, leaderId: string): Team => ({ ...team, members: team.members.map((member) => ({ ...member, leader: member.id === leaderId })) });
