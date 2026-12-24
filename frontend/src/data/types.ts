// Shapes follow the draft contracts in docs/data-model-and-api.md (HACK-14), so API responses can replace the examples.

export type EventFormat = 'ONLINE' | 'ON_SITE' | 'HYBRID';

export interface Hackathon {
  id: string;
  name: string;
  summary: string;
  description: string;
  submissionRequirements: string;
  format: EventFormat;
  location: string | null;
  timeZone: string;
  registrationOpensAt: string;
  registrationClosesAt: string;
  startsAt: string;
  submissionDeadline: string;
  endsAt: string;
  minTeamSize: number;
  maxTeamSize: number;
  maxParticipants: number | null;
  registeredCount: number;
  organizer: string;
  status: 'DRAFT' | 'PUBLISHED' | 'CANCELLED';
}

export type HackathonDate = 'registrationOpensAt' | 'registrationClosesAt' | 'startsAt' | 'submissionDeadline' | 'endsAt';

/** An event as its organizer sees it. A draft can be saved before the dates are known, so any of them may be `null`. */
export type ManagedHackathon = Omit<Hackathon, HackathonDate> & Record<HackathonDate, string | null>;

export type RoleCode = 'FRONTEND' | 'BACKEND' | 'FULLSTACK' | 'MOBILE' | 'DESIGN' | 'DATA' | 'QA' | 'PRODUCT';

/** One string per day, Monday first, one character per hour from 08:00 to 24:00. "1" means available. */
export type Week = string[];

/** `points: null` means the profile does not have the data. It is never shown as zero. */
export interface Criterion {
  label: string;
  points: number | null;
  /** Weight of the criterion: the most points it can add to the score. */
  max: number;
  reason: string;
}

export interface Candidate {
  id: string;
  name: string;
  role: RoleCode;
  skills: string[];
  goal: string;
  projects: number | null;
  /** `null` when the person does not show exact hours. */
  week: Week | null;
  criteria: Criterion[];
}

export interface TeamMember {
  id: string;
  name: string;
  role: RoleCode;
  email: string;
  leader: boolean;
  /** Takes part in the Trial Sprint and has not joined the team yet. */
  inTrial: boolean;
}

export interface OpenRole {
  role: RoleCode;
  skills: string[];
}

export interface Team {
  id: string;
  name: string;
  hackathonId: string;
  goal: string;
  project: string | null;
  members: TeamMember[];
  openRoles: OpenRole[];
  confirmed: boolean;
  agreement: string[];
  tasks: Task[];
  submission: Submission | null;
  /** `null` when the team did not use the optional Trial Sprint. */
  trial: Trial | null;
}

/** What people outside the team can see. */
export type TeamAd = Pick<Team, 'id' | 'name' | 'hackathonId' | 'goal' | 'members' | 'openRoles'>;

export interface TrialPlan {
  goal: string;
  from: string;
  to: string;
  window: string;
  effort: string;
}

export interface Trial extends TrialPlan {
  decisionOn: string;
  tasks: Task[];
  /** Decision of the current user. */
  decision: 'JOIN' | 'LEAVE' | null;
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export interface Task {
  id: number;
  title: string;
  assignee: string;
  due: string;
  status: TaskStatus;
  link?: string;
}

export type AnswerStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED';

/** Sent by the leader. `TEAM` leads straight to membership, `TRIAL` only to the Trial Sprint. */
export interface Invitation {
  id: string;
  kind: 'TEAM' | 'TRIAL';
  teamId: string;
  personId: string;
  personName: string;
  role: RoleCode;
  hackathonId: string;
  message: string;
  status: AnswerStatus;
  expiresAt: string;
}

export interface ReceivedInvitation {
  id: string;
  team: TeamAd;
  role: RoleCode;
  message: string;
  /** `null` when the invitation leads straight to the team. */
  trial: TrialPlan | null;
  status: AnswerStatus;
  expiresAt: string;
}

/** A participant asks for a place, and the team leader answers. */
export interface JoinRequest {
  id: string;
  teamId: string;
  personId: string;
  role: RoleCode;
  message: string;
  status: AnswerStatus;
}

export interface Submission {
  title: string;
  summary: string;
  repository: string;
  demo: string;
}

/** Points from a judge for every criterion of the event. */
export interface Evaluation {
  scores: Record<string, number>;
  feedback: string;
}

export interface Profile {
  fullName: string;
  roles: RoleCode[];
  skills: string[];
  completedProjects: string;
  attendedHackathons: string;
  goal: string;
  workStyle: string;
  preferredFormat: string;
  link: string;
  week: Week;
  discoverable: boolean;
  showAvailability: boolean;
}
