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

export interface TeamAd {
  id: string;
  name: string;
  hackathonId: string;
  goal: string;
  members: { name: string; role: RoleCode }[];
  openRoles: { role: RoleCode; skills: string[] }[];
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

export interface Invitation {
  id: string;
  to: string;
  role: RoleCode;
  hackathonId: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
  expiresAt: string;
}

export interface Submission {
  title: string;
  summary: string;
  repository: string;
  demo: string;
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
