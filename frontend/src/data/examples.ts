// Example content based on the UX prototype. Replace with API data when the backend modules exist.
import type { Candidate, Criterion, Evaluation, Hackathon, Invitation, JoinRequest, Profile, ReceivedInvitation, RoleCode, Task, Team, TeamAd, TeamMember, Week } from './types';

/** The examples describe this moment: the Trial Sprint is running, the hackathon has not started. */
export const today = '2026-11-03';

const event = (
  id: string,
  name: string,
  summary: string,
  details: Pick<Hackathon, 'description' | 'format' | 'location' | 'registeredCount' | 'maxParticipants'> & { days: [string, string]; closes: string; teamSize?: [number, number] },
): Hackathon => ({
  id,
  name,
  summary,
  description: details.description,
  submissionRequirements: 'Project summary, repository link and a short demo.',
  format: details.format,
  location: details.location,
  timeZone: 'Asia/Almaty',
  registrationOpensAt: '2026-10-20T09:00:00+05:00',
  registrationClosesAt: `${details.closes}T23:59:00+05:00`,
  startsAt: `${details.days[0]}T09:00:00+05:00`,
  submissionDeadline: `${details.days[1]}T18:00:00+05:00`,
  endsAt: `${details.days[1]}T20:00:00+05:00`,
  minTeamSize: details.teamSize?.[0] ?? 3,
  maxTeamSize: details.teamSize?.[1] ?? 4,
  maxParticipants: details.maxParticipants,
  registeredCount: details.registeredCount,
  organizer: 'Aigerim Sadykova',
  status: 'PUBLISHED',
});

export const hackathons: Hackathon[] = [
  event('campus-build-weekend', 'Campus Build Weekend', 'Student ideas, real prototypes', {
    description:
      'Work with students from different disciplines and create a useful prototype over one weekend. Choose your teammates before the event and agree on how you will work together.',
    format: 'HYBRID',
    location: 'Astana',
    days: ['2026-11-06', '2026-11-08'],
    closes: '2026-11-02',
    registeredCount: 48,
    maxParticipants: 120,
  }),
  event('climate-solutions-lab', 'Climate Solutions Lab', 'Build for a more sustainable campus', {
    description:
      'Pick one habit that wastes energy, water or materials on campus and build a tool that helps people change it. Mentors share open campus data on the first day.',
    format: 'ONLINE',
    location: null,
    days: ['2026-11-13', '2026-11-15'],
    closes: '2026-11-09',
    teamSize: [3, 5],
    registeredCount: 31,
    maxParticipants: null,
  }),
  event('open-innovation-jam', 'Open Innovation Jam', 'Turn an everyday problem into a working demo', {
    description:
      'Bring a small everyday problem, find people who share it and leave with a demo that works. Any technology is welcome, and so are first-time participants.',
    format: 'ON_SITE',
    location: 'Astana',
    days: ['2026-11-20', '2026-11-22'],
    closes: '2026-11-16',
    teamSize: [2, 3],
    registeredCount: 27,
    maxParticipants: 80,
  }),
  event('open-data-sprint', 'Open Data Sprint', 'Make public data easier to read', {
    description: 'Choose an open dataset and turn it into something a neighbour could understand: a map, a story, a small service or a bot.',
    format: 'ONLINE',
    location: null,
    days: ['2026-11-27', '2026-11-29'],
    closes: '2026-11-23',
    registeredCount: 12,
    maxParticipants: null,
  }),
  event('health-tech-weekend', 'Health Tech Weekend', 'Small tools for student wellbeing', {
    description: 'Build a small tool that helps students sleep, move or ask for support. Doctors and psychologists answer questions during the event.',
    format: 'ON_SITE',
    location: 'Almaty',
    days: ['2026-12-04', '2026-12-06'],
    closes: '2026-11-30',
    registeredCount: 60,
    maxParticipants: 60,
  }),
  event('game-build-night', 'Game Build Night', 'One mechanic, one weekend, one playable build', {
    description: 'Teams get one game mechanic on Friday evening and show a playable build on Sunday. Artists, writers and musicians are as welcome as developers.',
    format: 'HYBRID',
    location: 'Astana',
    days: ['2026-12-11', '2026-12-13'],
    closes: '2026-12-07',
    registeredCount: 9,
    maxParticipants: 60,
  }),
];

export const pastHackathon: Hackathon = {
  ...event('autumn-idea-sprint', 'Autumn Idea Sprint', 'From a student problem to a first version', {
    description: 'Choose one problem students meet every day and build the first version of a solution.',
    format: 'ON_SITE',
    location: 'Astana',
    days: ['2026-10-23', '2026-10-25'],
    closes: '2026-10-19',
    registeredCount: 36,
    maxParticipants: 40,
  }),
  registrationOpensAt: '2026-10-05T09:00:00+05:00',
};

export const draftHackathon: Hackathon = {
  ...event('winter-prototype-jam', 'Winter Prototype Jam', 'A warm place for unfinished ideas', {
    description: 'Finish a prototype you started during the semester, together with people who have the skills you missed.',
    format: 'ON_SITE',
    location: 'Astana',
    days: ['2027-01-22', '2027-01-24'],
    closes: '2027-01-18',
    registeredCount: 0,
    maxParticipants: 60,
  }),
  registrationOpensAt: '2026-12-21T09:00:00+05:00',
  status: 'DRAFT',
};

const HOURS = 16;
const hours = (from: number, to: number) => Array.from({ length: HOURS }, (_, i) => (i + 8 >= from && i + 8 < to ? '1' : '0')).join('');
const week = (weekday: string, saturday: string, sunday: string): Week => [...Array<string>(5).fill(weekday), saturday, sunday];
const free = hours(0, 0);

export const initialProfile: Profile = {
  fullName: 'Alex Morgan',
  roles: ['FRONTEND'],
  skills: ['React', 'TypeScript'],
  completedProjects: '2',
  attendedHackathons: '',
  goal: 'BUILD_PRODUCT',
  workStyle: 'TOGETHER',
  preferredFormat: '',
  link: 'https://github.com/example/campus-project',
  week: week(hours(18, 21), hours(13, 18), hours(13, 18)),
  discoverable: true,
  showAvailability: false,
};

const criteria = (...items: [number | null, string][]): Criterion[] =>
  [
    { label: 'Skills coverage', max: 40 },
    { label: 'Availability overlap', max: 30 },
    { label: 'Experience fit', max: 20 },
    { label: 'Working preferences', max: 10 },
  ].map((criterion, index) => ({ ...criterion, points: items[index][0], reason: items[index][1] }));

export const candidates: Candidate[] = [
  {
    id: 'sam-rivera',
    name: 'Sam Rivera',
    role: 'BACKEND',
    skills: ['Node.js', 'PostgreSQL'],
    goal: 'Finish a useful prototype',
    projects: 3,
    week: week(hours(18, 21), hours(13, 18), free),
    criteria: criteria(
      [36, 'Covers the backend role your team needs, with Node.js and PostgreSQL'],
      [24, '20 of your 25 free hours a week match'],
      [17, '3 finished projects next to your 2'],
      [8.5, 'Same goal, slightly different way of working'],
    ),
  },
  {
    id: 'taylor-kim',
    name: 'Taylor Kim',
    role: 'DESIGN',
    skills: ['Figma', 'User research'],
    goal: 'Learn and ship',
    projects: 2,
    week: week(hours(19, 22), hours(13, 18), hours(13, 18)),
    criteria: criteria(
      [36, 'Covers the design role your team needs, with Figma'],
      [24, '20 of your 25 free hours a week match'],
      [14, '2 finished projects, the same as you'],
      [8, 'Likes to work together, wants to learn'],
    ),
  },
  {
    id: 'dana-omarova',
    name: 'Dana Omarova',
    role: 'QA',
    skills: ['Testing', 'Python'],
    goal: 'Join a first hackathon',
    projects: null,
    week: null,
    criteria: criteria(
      [30, 'Adds testing, which nobody in your team has'],
      [18, '15 of your 25 free hours a week match'],
      [null, 'Dana has not added experience yet'],
      [10, 'Same goal, same way of working'],
    ),
  },
  {
    id: 'jamie-lee',
    name: 'Jamie Lee',
    role: 'FULLSTACK',
    skills: ['React', 'Python'],
    goal: 'Explore a new idea',
    projects: 4,
    week: week(free, hours(12, 18), hours(12, 18)),
    criteria: criteria(
      [28, 'Adds Python, but React is already in your team'],
      [12, '10 of your 25 free hours a week match, only at weekends'],
      [18, '4 finished projects next to your 2'],
      [9, 'Prefers the same format'],
    ),
  },
  {
    id: 'timur-aliyev',
    name: 'Timur Aliyev',
    role: 'DATA',
    skills: ['Python', 'Machine learning'],
    goal: 'Win a prize',
    projects: 2,
    week: week(hours(18, 21), free, free),
    criteria: criteria(
      [26, 'Adds data skills your project may not need yet'],
      [18, '15 of your 25 free hours a week match'],
      [15, '2 finished projects, the same as you'],
      [5, 'Different goal: you want to build, Timur wants to win'],
    ),
  },
];

const member = (name: string, role: RoleCode, state: 'LEADER' | 'MEMBER' | 'TRIAL' = 'MEMBER'): TeamMember => ({
  id: name.toLowerCase().replaceAll(' ', '-'),
  name,
  role,
  email: `${name.split(' ')[0].toLowerCase()}@example.com`,
  leader: state === 'LEADER',
  inTrial: state === 'TRIAL',
});

/** The signed-in participant. */
export const currentUserId = 'alex-morgan';

export const teamAds: TeamAd[] = [
  {
    id: 'green-loop',
    name: 'Green Loop',
    hackathonId: 'climate-solutions-lab',
    goal: 'Show how much food the campus canteen throws away and help to share it',
    members: [member('Jordan Park', 'BACKEND', 'LEADER'), member('Mina Cho', 'DATA')],
    openRoles: [{ role: 'FRONTEND', skills: ['React', 'TypeScript'] }],
  },
  {
    id: 'open-door',
    name: 'Open Door',
    hackathonId: 'open-innovation-jam',
    goal: 'Help new students find the right room, office and person in their first week',
    members: [member('Aruzhan Nur', 'PRODUCT', 'LEADER')],
    openRoles: [
      { role: 'FRONTEND', skills: ['React'] },
      { role: 'DESIGN', skills: ['Figma'] },
    ],
  },
  {
    id: 'plain-numbers',
    name: 'Plain Numbers',
    hackathonId: 'open-data-sprint',
    goal: 'Explain the city budget with pictures a school student can read',
    members: [member('Leo Hart', 'DATA', 'LEADER'), member('Madi Serik', 'BACKEND')],
    openRoles: [
      { role: 'DESIGN', skills: ['Figma', 'User research'] },
      { role: 'QA', skills: ['Testing'] },
    ],
  },
];

export const initialTeam: Team = {
  id: 'campus-builders',
  name: 'Campus Builders',
  hackathonId: 'campus-build-weekend',
  project: 'Campus companion',
  goal: 'A simple way for students to discover campus events and coordinate attendance',
  members: [member('Alex Morgan', 'FRONTEND', 'LEADER'), member('Sam Rivera', 'BACKEND', 'TRIAL'), member('Taylor Kim', 'DESIGN', 'TRIAL')],
  openRoles: [{ role: 'QA', skills: ['Testing'] }],
  confirmed: false,
  agreement: ['Check in every day at 18:00', 'Raise blockers early', 'Keep the first version small'],
  tasks: [
    { id: 1, title: 'Build the project page', assignee: 'Alex Morgan', due: '2026-11-06T20:00', status: 'TODO' },
    { id: 2, title: 'Write the demo script', assignee: 'Taylor Kim', due: '2026-11-07T20:00', status: 'TODO' },
    { id: 3, title: 'Connect the profile form to the API', assignee: 'Sam Rivera', due: '2026-11-07T18:00', status: 'IN_PROGRESS' },
    { id: 4, title: 'Test the main path on a phone', assignee: 'Alex Morgan', due: '2026-11-08T12:00', status: 'IN_PROGRESS' },
    { id: 5, title: 'Define the project scope', assignee: 'Taylor Kim', due: '2026-11-06T12:00', status: 'DONE' },
    { id: 6, title: 'Create the repository', assignee: 'Sam Rivera', due: '2026-11-06T11:00', status: 'DONE' },
    { id: 7, title: 'Draw the event list', assignee: 'Taylor Kim', due: '2026-11-06T16:00', status: 'DONE' },
    { id: 8, title: 'Set up the database', assignee: 'Sam Rivera', due: '2026-11-06T18:00', status: 'DONE' },
  ] satisfies Task[],
  submission: null,
  trial: {
    goal: 'Build and review one shared profile feature',
    from: '2026-11-03',
    to: '2026-11-04',
    decisionOn: '2026-11-05',
    window: '18:00\u2060–\u206020:00',
    effort: '2 hours per person',
    decision: null,
    tasks: [
      { id: 1, title: 'Sketch one shared feature', assignee: 'Alex Morgan', due: '2026-11-03T20:00', status: 'TODO' },
      { id: 2, title: 'Connect the interface', assignee: 'Sam Rivera', due: '2026-11-04T18:00', status: 'IN_PROGRESS' },
      { id: 3, title: 'Review the API contract', assignee: 'Taylor Kim', due: '2026-11-03T19:00', status: 'DONE', link: 'https://github.com/example/campus-companion/pull/1' },
    ],
  },
};

/** Already counted in `registeredCount` of these events. */
export const initialRegisteredIds = ['campus-build-weekend', 'open-innovation-jam'];

const acceptedTrial = (personId: string, personName: string, role: RoleCode): Invitation => ({
  id: `sent-${personId}`,
  kind: 'TRIAL',
  teamId: initialTeam.id,
  personId,
  personName,
  role,
  hackathonId: initialTeam.hackathonId,
  message: '',
  status: 'ACCEPTED',
  expiresAt: '2026-11-03T12:00:00+05:00',
});

export const initialSentInvitations = [acceptedTrial('sam-rivera', 'Sam Rivera', 'BACKEND'), acceptedTrial('taylor-kim', 'Taylor Kim', 'DESIGN')];

export const initialReceivedInvitations: ReceivedInvitation[] = [
  {
    id: 'received-open-door',
    team: teamAds[1],
    role: 'FRONTEND',
    message: 'We saw your campus project. Would you build the map with us?',
    trial: null,
    status: 'PENDING',
    expiresAt: '2026-11-06T18:00:00+05:00',
  },
  {
    id: 'received-green-loop',
    team: teamAds[0],
    role: 'FRONTEND',
    message: '',
    trial: {
      goal: 'Turn one week of canteen numbers into a page people understand',
      from: '2026-11-10',
      to: '2026-11-11',
      window: '18:00\u2060–\u206020:00',
      effort: '2 hours per person',
    },
    status: 'PENDING',
    expiresAt: '2026-11-08T12:00:00+05:00',
  },
];

/** Requests to the teams the current user leads. */
export const initialJoinRequests: JoinRequest[] = [
  {
    id: 'request-dana-omarova',
    teamId: initialTeam.id,
    personId: 'dana-omarova',
    role: 'QA',
    message: 'I would like to test the app with you. This is my first hackathon.',
    status: 'PENDING',
  },
];

export interface RegisteredTeam {
  name: string;
  members: string[];
  confirmed: boolean;
  project: string | null;
}

const registeredTeam = (name: string, members: string[], confirmed: boolean, project: string | null = null): RegisteredTeam => ({ name, members, confirmed, project });
const registration = (name: string, date: string) => ({ name, email: `${name.split(' ')[0].toLowerCase()}@example.com`, date: `2026-${date}T12:00:00+05:00` });

/** What the organizer sees: the first teams, how many there are, and people who may still need a team. */
export const eventRegistrations: Record<string, { total: number; confirmed: number; teams: RegisteredTeam[]; people: ReturnType<typeof registration>[] }> = {
  [hackathons[0].id]: {
    total: 11,
    confirmed: 9,
    teams: [
      registeredTeam('Night Library', ['Aliya Kassen', 'Ben Osei', 'Chen Li', 'Damir Yer'], true),
      registeredTeam('Second Lunch', ['Hana Sato', 'Ilyas Tokar', 'Jana Weber'], true),
      registeredTeam('Room 404', ['Kai Moreno', 'Lina Popova'], false),
    ],
    people: [
      registration('Alex Morgan', '10-28'),
      registration('Sam Rivera', '10-24'),
      registration('Taylor Kim', '10-25'),
      registration('Dana Omarova', '11-01'),
      registration('Jamie Lee', '10-26'),
      registration('Timur Aliyev', '10-30'),
      registration('Askar Zhumabek', '10-22'),
      registration('Emma Fischer', '10-27'),
      registration('Kamila Seitova', '10-29'),
      registration('Noah Brandt', '10-31'),
      registration('Olga Mirova', '11-02'),
      registration('Ravi Menon', '11-02'),
    ],
  },
  [pastHackathon.id]: {
    total: 10,
    confirmed: 10,
    teams: [
      registeredTeam('Lost and Found', ['Elif Demir', 'Farid Aman', 'Gita Rao'], true, 'Found it'),
      registeredTeam('Quiet Floor', ['Aliya Kassen', 'Ben Osei', 'Chen Li'], true, 'Quiet seats'),
      registeredTeam('Bus 12', ['Mira Holt', 'Nils Berg', 'Oraz Tulegen', 'Petra Novak'], true, 'Next bus'),
      registeredTeam('Paper Trail', ['Rita Salas', 'Said Karim', 'Uma Lind'], true),
    ],
    people: [],
  },
};

export const rubric = ['Problem relevance', 'Implementation', 'User experience', 'Presentation'];

/** Saved evaluations by team name. */
export const initialEvaluations: Record<string, Evaluation> = {
  'Quiet Floor': { scores: { [rubric[0]]: 9, [rubric[1]]: 7, [rubric[2]]: 8, [rubric[3]]: 8 }, feedback: '' },
};

export type PlatformRole = 'PARTICIPANT' | 'ORGANIZER' | 'MENTOR' | 'JUDGE' | 'ADMIN';

export const platformUsers: { name: string; email: string; roles: PlatformRole[] }[] = [
  { name: 'Aigerim Sadykova', email: 'aigerim@example.com', roles: ['ORGANIZER'] },
  { name: 'Alex Morgan', email: 'alex@example.com', roles: ['PARTICIPANT'] },
  { name: 'Nurlan Abay', email: 'nurlan@example.com', roles: ['PARTICIPANT', 'JUDGE'] },
  { name: 'Sam Rivera', email: 'sam@example.com', roles: ['PARTICIPANT'] },
  { name: 'Vera Lind', email: 'vera@example.com', roles: ['PARTICIPANT', 'MENTOR'] },
];
