# HackTeam — Shared Data Model and API Contracts

**Related Issue:** HACK-14  
**Document Status:** Proposed for team review (see [Decisions](#8-decisions))  
**Project:** HackTeam Diploma Project  
**Prepared by:** Yergalyuly Daniyar

## 1. Purpose and Scope

This document defines the tables and REST endpoints shared by the first modules: participant profiles, hackathons and teams. It lets the modules be developed in parallel and integrated without conflicts.

It is based on the [Requirements Specification](requirements.md) and on the pages in [`frontend/`](../frontend/README.md) (HACK-15). Matching, Trial Sprint, workspace, submission, evaluation and research consent are outside its scope, but section 6 shows which data matching will use.

The SQL in section 3 is ready to be copied into migrations by the module owners.

![Entity-Relationship Diagram](../diagrams/hackteam-er.png)

## 2. Module Ownership

Every table and endpoint has one owner. Only the owner changes them. Other members propose changes in a Pull Request.

| Module | Tables | Endpoints | Owner |
|---|---|---|---|
| Identity & Access | `users`, `user_roles`, `audit_events` | `/auth`, `/admin/users` | Daniyar ([implemented](../backend/README.md) in HACK-13) |
| Participant Profiles | `skills`, `project_roles`, `participant_profiles`, `profile_skills`, `profile_roles`, `availability_intervals` | `/profiles`, `/skills`, `/project-roles` | Madina |
| Hackathon Management | `hackathons`, `hackathon_registrations` | `/hackathons` | Daniyar |
| Teams & Invitations | `teams`, `team_memberships`, `team_role_requirements`, `team_role_requirement_skills`, `team_invitations` | `/teams`, `/invitations`, `/hackathons/{id}/teams` | Daniyar |

The table lists the backend owners. Kassymbek develops the frontend for all modules (HACK-15), so Hackathon Management and Teams & Invitations are assigned to Daniyar. For these two modules this replaces the owners named in [Architecture](architecture.md) and [Requirements](requirements.md).

**Dependencies.** Profiles and Hackathons depend only on Identity, so they can be developed at the same time. Teams depends on both and comes after them. A module calls the public service of another module and never uses its repositories or tables directly. Foreign keys between modules are allowed.

## 3. Data Model

### 3.1 Participant Profiles

`skills` and `project_roles` are fixed lists filled by a migration. Participants choose from them, because free text such as "React" and "ReactJS" could not be compared by the matching method.

An empty optional field means "not specified". It must not be treated as zero (FR-09).

```sql
create table skills (
    id   integer     generated always as identity primary key,
    name varchar(50) not null
);
create unique index uq_skills_name on skills (lower(name));

-- What a person does in a project. Not to be confused with platform roles in user_roles.
create table project_roles (
    code varchar(30) primary key,
    name varchar(50) not null
);

create table participant_profiles (
    user_id             uuid        primary key references users (id) on delete cascade,
    time_zone           varchar(50) not null,                 -- IANA name, for example Asia/Almaty
    completed_projects  integer,
    attended_hackathons integer,
    goal                varchar(20),
    work_style          varchar(20),
    preferred_format    varchar(20),
    project_url         varchar(500),
    discoverable        boolean     not null default false,   -- can be found, recommended and invited
    show_availability   boolean     not null default false,   -- others can see the exact hours
    updated_at          timestamptz not null,
    constraint ck_profiles_projects   check (completed_projects between 0 and 100),
    constraint ck_profiles_hackathons check (attended_hackathons between 0 and 100),
    constraint ck_profiles_goal       check (goal in ('LEARN', 'BUILD_PRODUCT', 'WIN', 'NETWORK')),
    constraint ck_profiles_work_style check (work_style in ('TOGETHER', 'INDEPENDENT', 'MIXED')),
    constraint ck_profiles_format     check (preferred_format in ('ONLINE', 'ON_SITE', 'HYBRID')),
    constraint ck_profiles_url        check (project_url like 'https://%')
);

create table profile_skills (
    user_id  uuid    not null references participant_profiles (user_id) on delete cascade,
    skill_id integer not null references skills (id),
    primary key (user_id, skill_id)
);

create table profile_roles (
    user_id   uuid        not null references participant_profiles (user_id) on delete cascade,
    role_code varchar(30) not null references project_roles (code),
    primary key (user_id, role_code)
);

-- Repeats every week, whole hours, in the time zone of the profile. 18 to 21 means 18:00-21:00.
create table availability_intervals (
    user_id     uuid    not null references participant_profiles (user_id) on delete cascade,
    day_of_week integer not null,                             -- 1 is Monday, 7 is Sunday
    start_hour  integer not null,
    end_hour    integer not null,
    primary key (user_id, day_of_week, start_hour),
    constraint ck_availability_day   check (day_of_week between 1 and 7),
    constraint ck_availability_hours check (start_hour >= 0 and end_hour <= 24 and start_hour < end_hour)
);
```

Initial `project_roles`: `FRONTEND`, `BACKEND`, `FULLSTACK`, `MOBILE`, `DESIGN`, `DATA`, `QA`, `PRODUCT`.

Initial `skills`: React, TypeScript, Node.js, Java, Python, PostgreSQL, Figma, User research, Flutter, Machine learning, Testing, Presenting.

The full name and email are stored only in `users`. The profile page also edits the name, so the Profiles module passes it to the Identity module. Participation history (FR-11) needs no table of its own: it will be read from confirmed teams, trials and submissions, so it cannot differ from the facts.

### 3.2 Hackathon Management

```sql
create table hackathons (
    id                      uuid          primary key,
    organizer_id            uuid          not null references users (id),
    name                    varchar(150)  not null,
    summary                 varchar(120),                      -- one line for the catalog
    description             varchar(5000),
    submission_requirements varchar(2000),
    format                  varchar(20)   not null,
    location                varchar(150),                      -- empty for online events
    time_zone               varchar(50)   not null,
    registration_opens_at   timestamptz,
    registration_closes_at  timestamptz,
    starts_at               timestamptz,
    submission_deadline     timestamptz,
    ends_at                 timestamptz,
    min_team_size           integer       not null,
    max_team_size           integer       not null,
    max_participants        integer,                           -- empty means no limit
    status                  varchar(20)   not null,
    created_at              timestamptz   not null,
    constraint ck_hackathons_format    check (format in ('ONLINE', 'ON_SITE', 'HYBRID')),
    constraint ck_hackathons_location  check (status = 'DRAFT' or format = 'ONLINE' or location is not null),
    constraint ck_hackathons_status    check (status in ('DRAFT', 'PUBLISHED', 'CANCELLED')),
    constraint ck_hackathons_team_size check (min_team_size >= 1 and min_team_size <= max_team_size),
    constraint ck_hackathons_capacity  check (max_participants > 0),
    constraint ck_hackathons_complete  check (status = 'DRAFT' or num_nulls(summary, description,
        registration_opens_at, registration_closes_at, starts_at, submission_deadline, ends_at) = 0),
    constraint ck_hackathons_dates     check (status = 'DRAFT' or (registration_opens_at < registration_closes_at
        and registration_closes_at <= starts_at
        and starts_at < submission_deadline
        and submission_deadline <= ends_at))
);
create index ix_hackathons_status on hackathons (status, starts_at);

-- A row exists while the participant is registered. Withdrawal deletes it.
create table hackathon_registrations (
    hackathon_id  uuid        not null references hackathons (id),
    user_id       uuid        not null references users (id),
    registered_at timestamptz not null,
    primary key (hackathon_id, user_id)
);
create index ix_registrations_user on hackathon_registrations (user_id);
```

"Registration open", "In progress" and "Finished" are calculated from the dates and are not stored.

### 3.3 Teams and Invitations

```sql
create table teams (
    id           uuid         primary key,
    hackathon_id uuid         not null references hackathons (id),
    name         varchar(100) not null,
    goal         varchar(500),
    status       varchar(20)  not null,
    created_at   timestamptz  not null,
    constraint uq_teams_hackathon unique (id, hackathon_id),   -- target of the composite keys below
    constraint ck_teams_status check (status in ('FORMING', 'CONFIRMED', 'DISBANDED'))
);
create unique index uq_teams_name on teams (hackathon_id, lower(name)) where status <> 'DISBANDED';

create table team_memberships (
    team_id      uuid        not null,
    user_id      uuid        not null,
    hackathon_id uuid        not null,
    role_code    varchar(30) references project_roles (code),
    is_leader    boolean     not null,
    joined_at    timestamptz not null,
    primary key (team_id, user_id),
    constraint uq_memberships_one_team unique (hackathon_id, user_id),
    constraint fk_memberships_team foreign key (team_id, hackathon_id)
        references teams (id, hackathon_id),
    constraint fk_memberships_registration foreign key (hackathon_id, user_id)
        references hackathon_registrations (hackathon_id, user_id)
);
create unique index uq_memberships_leader on team_memberships (team_id) where is_leader;

-- How many people the team needs in a role in total, including those who have already joined.
create table team_role_requirements (
    id        uuid        primary key,
    team_id   uuid        not null references teams (id) on delete cascade,
    role_code varchar(30) not null references project_roles (code),
    slots     integer     not null,
    constraint uq_role_requirements unique (team_id, role_code),
    constraint ck_role_requirements_slots check (slots >= 1)
);

create table team_role_requirement_skills (
    requirement_id uuid    not null references team_role_requirements (id) on delete cascade,
    skill_id       integer not null references skills (id),
    primary key (requirement_id, skill_id)
);

-- The team leader sends an INVITATION. A participant who wants to join sends a REQUEST.
create table team_invitations (
    id             uuid        primary key,
    kind           varchar(20) not null,
    team_id        uuid        not null,
    hackathon_id   uuid        not null,
    participant_id uuid        not null,                      -- who joins the team if the answer is yes
    created_by     uuid        not null references users (id),
    role_code      varchar(30) references project_roles (code),
    message        varchar(500),
    status         varchar(20) not null,
    created_at     timestamptz not null,
    expires_at     timestamptz,                               -- empty for requests
    responded_at   timestamptz,
    constraint fk_invitations_team foreign key (team_id, hackathon_id)
        references teams (id, hackathon_id),
    constraint fk_invitations_registration foreign key (hackathon_id, participant_id)
        references hackathon_registrations (hackathon_id, user_id) on delete cascade,
    constraint ck_invitations_kind   check (kind in ('INVITATION', 'REQUEST')),
    constraint ck_invitations_status
        check (status in ('PENDING', 'ACCEPTED', 'DECLINED', 'CANCELLED', 'EXPIRED')),
    constraint ck_invitations_expiry check ((kind = 'REQUEST') = (expires_at is null) and created_at < expires_at)
);
create unique index uq_invitations_pending on team_invitations (team_id, participant_id) where status = 'PENDING';
create index ix_invitations_user on team_invitations (participant_id);
```

## 4. Business Rules

### 4.1 Membership

The policy for FR-18 is: **one participant can be in at most one team per hackathon.** The database enforces it, so simultaneous requests cannot break it.

| Rule | Enforced by |
|---|---|
| One team per participant in a hackathon | `uq_memberships_one_team` |
| Only registered participants can be members, be invited or ask to join | `fk_memberships_registration`, `fk_invitations_registration` |
| A registered participant cannot withdraw while in a team | `fk_memberships_registration` blocks the deletion |
| A team has at most one leader | `uq_memberships_leader` |
| One pending invitation or request per participant and team | `uq_invitations_pending` |
| Team size does not exceed `max_team_size` | Service, with the team row locked |
| Registrations do not exceed `max_participants` | Service, with the hackathon row locked |

### 4.2 Hackathon

`DRAFT → PUBLISHED → CANCELLED`

- A draft needs only a name, a format and a team size. All other rules are checked when it is published.
- Drafts are visible only to their organizer and administrators.
- Registration is possible while the hackathon is `PUBLISHED` and the current time is within the registration period. Organizers cannot register for their own event.
- Team size limits cannot be changed after publication. `max_participants` cannot become lower than the number of registrations.

### 4.3 Team

`FORMING ⇄ CONFIRMED`, and either of them `→ DISBANDED`

- The creator becomes the leader. Team, membership and role requirements are saved in one transaction.
- Teams can be created and changed until `starts_at`.
- A team becomes `CONFIRMED` when it reaches `min_team_size` and returns to `FORMING` when it falls below. There is no separate confirmation step, because every member has already agreed personally (FR-24).
- A leader must transfer leadership before leaving. The last member disbands the team instead.
- Disbanding deletes the memberships and cancels pending invitations and requests, so the members can join other teams.

### 4.4 Invitations and Requests to Join

`PENDING → ACCEPTED | DECLINED | CANCELLED | EXPIRED`

- The leader can invite a participant who is registered, is `discoverable` and has no team. The participant answers.
- A registered participant who has no team can ask to join a team with a free place. The leader answers.
- Members plus pending invitations cannot exceed `max_team_size`. Requests do not take a place.
- An invitation past `expires_at` cannot be accepted. The service marks it as `EXPIRED` when it is read or when a new invitation is created. Requests have no expiry date.

Accepting is one transaction for both kinds:

1. Lock the team row.
2. Check that the current user is the one who answers, that the status is `PENDING`, that an invitation has not expired, and that the hackathon has not started.
3. Check that the team has a free place.
4. Create the membership. If `uq_memberships_one_team` is violated, return `ALREADY_IN_TEAM`.
5. Mark the row as `ACCEPTED` and cancel the participant's other pending invitations and requests for this hackathon.
6. Update the team status.

A recommendation or a Trial Sprint never creates a membership by itself (BR-01). People who take part in a trial are not members yet. Everyone who decides to join after the trial becomes a member through the same steps.

## 5. API Contracts

### 5.1 Common Rules

- The base path is `/api/v1`. Paths use plural nouns in kebab-case, JSON fields use camelCase, and enum values are in upper case.
- Every endpoint requires login unless stated otherwise. Requests that change data must include the CSRF header.
- Dates are sent in UTC in ISO 8601 format, for example `2026-11-02T18:59:00Z`. The client converts them to the event or profile time zone.
- `PUT` replaces the whole object.
- Lists accept `page` (from 0), `size` (10 by default, 100 at most) and `sort`, and return `{"content": [...], "page": {"size", "number", "totalElements", "totalPages"}}`.
- Errors use `application/problem+json`:

| Status | Meaning |
|---|---|
| 400 | Invalid input. Wrong fields are listed in `errors` |
| 401 | Not signed in |
| 403 | Signed in, but the action is not allowed |
| 404 | Does not exist, or the user must not know that it exists |
| 409 | The action conflicts with the current state. The reason is in `code` |

```json
{
  "title": "Conflict",
  "status": 409,
  "detail": "The team is already full",
  "code": "TEAM_FULL"
}
```

The `code` field and the page size limit of 100 are not implemented yet. Daniyar adds them to the shared code before the first module needs them, together with access to the hackathon pages without login and a method that changes the full name of a user.

### 5.2 Participant Profiles

| Method | Path | Access | Requirement |
|---|---|---|---|
| GET | `/profiles/me` | Owner. An empty profile is returned if nothing has been saved | FR-06 |
| PUT | `/profiles/me` | Owner. Saves the whole profile, including the name and availability | FR-06 to FR-10 |
| GET | `/profiles/{userId}` | Any signed-in user if the profile is `discoverable`, otherwise 404 | FR-10 |
| GET | `/skills` | Any signed-in user | FR-07 |
| GET | `/project-roles` | Any signed-in user | FR-07 |

`PUT /profiles/me`:

```json
{
  "fullName": "Alex Morgan",
  "timeZone": "Asia/Almaty",
  "roles": ["FRONTEND"],
  "skillIds": [1, 2],
  "completedProjects": 2,
  "attendedHackathons": null,
  "goal": "BUILD_PRODUCT",
  "workStyle": "TOGETHER",
  "preferredFormat": null,
  "projectUrl": "https://github.com/example/campus-project",
  "availability": [{"dayOfWeek": 1, "startHour": 18, "endHour": 21}],
  "discoverable": true,
  "showAvailability": false
}
```

At least one role is required. Overlapping intervals on the same day are rejected with 400.

`GET /profiles/{userId}` returns the same fields with `userId`, but without `discoverable` and `showAvailability`. It never contains the email. `availability` is `null` unless the owner allows showing it.

### 5.3 Hackathons

| Method | Path | Access | Requirement |
|---|---|---|---|
| GET | `/hackathons` | Everyone, also without login. Published events only, filters `query` (name, summary, location), `format`, `open` (registration is possible now) and `registered` (events of the current user) | FR-42 |
| GET | `/hackathons/{id}` | Everyone, also without login. A draft gives 404 to everyone except its organizer and administrators | FR-42 |
| GET | `/hackathons/managed` | `ORGANIZER`. Own events, including drafts | FR-41 |
| POST | `/hackathons` | `ORGANIZER`. Creates a draft | FR-40 |
| PUT | `/hackathons/{id}` | Event organizer, administrator | FR-41 |
| POST | `/hackathons/{id}/publish` | Event organizer. An incomplete draft gives 400 with the missing fields | FR-41 |
| POST | `/hackathons/{id}/cancel` | Event organizer, administrator | FR-41 |
| PUT | `/hackathons/{id}/registrations/me` | `PARTICIPANT`. Repeating the request changes nothing | FR-43, FR-44 |
| DELETE | `/hackathons/{id}/registrations/me` | Registered participant who has no team | FR-43 |
| GET | `/hackathons/{id}/registrations` | Event organizer, administrator. Names, emails and dates | FR-45 |

`POST /hackathons` and `PUT /hackathons/{id}`:

```json
{
  "name": "Campus Build Weekend",
  "summary": "Student ideas, real prototypes",
  "description": "A student hackathon for practical campus ideas.",
  "submissionRequirements": "Project summary, repository link and a short demo.",
  "format": "HYBRID",
  "location": "Astana",
  "timeZone": "Asia/Almaty",
  "registrationOpensAt": "2026-10-20T04:00:00Z",
  "registrationClosesAt": "2026-11-02T18:59:00Z",
  "startsAt": "2026-11-06T04:00:00Z",
  "submissionDeadline": "2026-11-08T13:00:00Z",
  "endsAt": "2026-11-08T15:00:00Z",
  "minTeamSize": 3,
  "maxTeamSize": 4,
  "maxParticipants": 120
}
```

The response adds `id`, `status`, `organizer` (`userId`, `fullName`), `registeredCount` and `registered`, which shows whether the current user is registered (`false` without login).

### 5.4 Teams and Invitations

| Method | Path | Access | Requirement |
|---|---|---|---|
| GET | `/teams` | Any signed-in user. Teams with a free place in hackathons that have not started, filters `hackathonId`, `roleCode` and `skillId` | FR-14 |
| GET | `/hackathons/{id}/teams` | Event organizer, administrator. Filter `status` | FR-45 |
| POST | `/hackathons/{id}/teams` | Registered participant who has no team | FR-13 |
| GET | `/teams/mine` | Any signed-in user. Teams in all hackathons | FR-17 |
| GET | `/teams/{id}` | Team members, event organizer, administrator | FR-17 |
| PUT | `/teams/{id}` | Team leader. Name, goal and role requirements | FR-14 |
| DELETE | `/teams/{id}` | Team leader. Disbands the team | FR-17 |
| PUT | `/teams/{id}/leader` | Team leader. Transfers leadership to another member | FR-17 |
| PUT | `/teams/{id}/members/{userId}` | Team leader. Changes the project role of a member | FR-17 |
| DELETE | `/teams/{id}/members/{userId}` | The member (leave) or team leader (remove) | FR-17 |
| POST | `/teams/{id}/invitations` | Team leader | FR-15 |
| POST | `/teams/{id}/join-requests` | Registered participant who has no team | UR-03 |
| GET | `/teams/{id}/invitations` | Team leader. Invitations and requests, filters `kind` and `status` | FR-15 |
| GET | `/invitations/mine` | Any signed-in user. Received invitations and own requests, filters `kind` and `status` | FR-16 |
| POST | `/invitations/{id}/accept` | Invited participant, or the team leader for a request | FR-16, FR-18 |
| POST | `/invitations/{id}/decline` | Invited participant, or the team leader for a request | FR-16 |
| DELETE | `/invitations/{id}` | Team leader, or the participant for a request. Cancels it while it is pending | FR-15 |

`POST /hackathons/{id}/teams`:

```json
{
  "name": "Campus Builders",
  "goal": "Build a useful prototype",
  "myRoleCode": "FRONTEND",
  "roleRequirements": [
    {"roleCode": "FRONTEND", "slots": 1, "skillIds": [1]},
    {"roleCode": "BACKEND", "slots": 1, "skillIds": [3, 6]}
  ]
}
```

`GET /teams/{id}`. Team lists return the same fields:

```json
{
  "id": "5f0c2c1e-6a0b-4b52-9d0e-0c7f0d3b8a11",
  "hackathon": {
    "id": "0b9f7a52-3c1d-4e0f-8a77-1f2e3d4c5b6a",
    "name": "Campus Build Weekend",
    "startsAt": "2026-11-06T04:00:00Z",
    "endsAt": "2026-11-08T15:00:00Z",
    "timeZone": "Asia/Almaty"
  },
  "name": "Campus Builders",
  "goal": "Build a useful prototype",
  "status": "FORMING",
  "members": [
    {
      "userId": "b4f3460e-b8f2-4829-8e52-0a4a9c5b86dd",
      "fullName": "Alex Morgan",
      "roleCode": "FRONTEND",
      "leader": true,
      "email": null
    }
  ],
  "roleRequirements": [
    {"roleCode": "FRONTEND", "slots": 1, "openSlots": 0, "skillIds": [1]},
    {"roleCode": "BACKEND", "slots": 1, "openSlots": 1, "skillIds": [3, 6]}
  ]
}
```

`email` is filled only when the current user is a member of the same team.

`POST /teams/{id}/invitations`:

```json
{
  "userId": "994f288e-8654-4399-9525-a577f0b06226",
  "roleCode": "BACKEND",
  "message": "We need help with the API.",
  "expiresAt": "2026-11-03T07:00:00Z"
}
```

`POST /teams/{id}/join-requests` accepts only `roleCode` and `message`, both optional.

The response to both contains `id`, `kind`, `status`, `createdAt`, `expiresAt`, `roleCode`, `message`, the team (`id`, `name`), the hackathon (`id`, `name`) and the participant (`userId`, `fullName`).

### 5.5 Conflict Codes

| Code | When it is returned |
|---|---|
| `REGISTRATION_CLOSED` | Registration outside the permitted period |
| `HACKATHON_FULL` | `max_participants` has been reached |
| `HACKATHON_LOCKED` | A published event is changed in a way that breaks existing registrations or teams |
| `IN_TEAM` | A participant withdraws from the event while still in a team |
| `ALREADY_IN_TEAM` | The participant already has a team in this hackathon |
| `TEAM_NAME_TAKEN` | Another team in the hackathon has this name |
| `TEAM_FULL` | There is no free place, counting pending invitations when a new one is sent |
| `FORMATION_CLOSED` | A team is changed after the hackathon has started |
| `LEADER_CANNOT_LEAVE` | The leader leaves without transferring leadership |
| `CANDIDATE_NOT_AVAILABLE` | The invited person is not registered, is hidden or has a team. The exact reason is not disclosed |
| `INVITATION_EXISTS` | There is already a pending invitation or request between this participant and this team |
| `INVITATION_NOT_PENDING` | The invitation or request has expired or has already been answered or cancelled |

## 6. Data for Matching

The model stores the inputs of all four criteria from the [Project Proposal](project-proposal.md). Normalization and weights will be defined by Madina in the algorithm specification.

| Criterion | Inputs | Definition fixed by this model |
|---|---|---|
| `R` — skills and roles | `profile_roles`, `profile_skills`, `team_role_requirements`, `team_role_requirement_skills`, `team_memberships.role_code` | A role slot is one unit of `slots`. It is covered by a member with the same `role_code` |
| `A` — availability | `availability_intervals`, `participant_profiles.time_zone` | A time slot is one hour of the week, converted to the hackathon time zone |
| `E` — experience | `completed_projects`, `attended_hackathons` | Self-reported. An empty value is unknown, not zero |
| `P` — preferences | `goal`, `work_style`, `preferred_format` | Compared as equal or different. An empty value is unknown |

A candidate is **eligible** for a team when they are registered for the hackathon, are `discoverable` and have no team in it, and the team has a free place. Both the skill-only baseline (B0) and the multi-criteria method (B1) use this same set.

Matching may use availability even when `show_availability` is off, but the explanation then shows only the size of the overlap and not the hours.

## 7. Database Migrations

- Tables of one module are created in one migration by its owner: `V2__create_hackathons.sql`.
- Take the next free number in `main`. If another Pull Request with the same number is merged first, rename yours before merging.
- A merged migration is never edited. Changes go into a new one.
- The Teams migration must come after Profiles and Hackathons, because it references their tables.
- Table names are plural and in snake_case. Primary keys are UUIDs created by the application, except for reference lists. Time is stored as `timestamptz`.

## 8. Decisions

### 8.1 Proposed

These points were open before the design in HACK-15. The answers become final when the Pull Request with this document is approved.

| ID | Question | Decision |
|---|---|---|
| D1 | Who owns Teams & Invitations? | Daniyar develops the backend, Kassymbek the frontend |
| D2 | Can a participant apply to a team, or only be invited? | Both. The design has "Ask to join", and user research (UR-03) asks for it. Requests are stored together with invitations |
| D4 | Which profile fields are needed? | Fields from section 3.1. Compared with the first draft, there is no skill level, one project link instead of a list, and the name is edited in the profile |
| D5 | Which fields does the hackathon form have? | Fields from section 3.2. The design adds a one-line summary and drafts that are not complete yet |
| D6 | Are there eligibility rules besides dates and capacity? | No. The form has no such fields |
| D8 | Who confirms a team? | Nobody separately. In the design a team is confirmed as soon as its people agree to join, so it is confirmed when it reaches the minimum size |

### 8.2 Open

| ID | Question | Current assumption | What changes otherwise |
|---|---|---|---|
| D3 | Is a Trial Sprint required before joining a team? The design calls it optional, but offers no invitation straight to the team. FR-15 and FR-16 require one | Optional. The leader can send either invitation, and the interface needs a second button. Trial invitations belong to the Trial Sprint module | `team_invitations` keeps only requests, and FR-15 and FR-16 are changed |
| D7 | In what order are candidates with incomplete profiles shown? | Madina defines it in the algorithm specification. The examples in the design are ordered by the share of known points, which would put a nearly empty profile first if its only known criterion is high | Only the matching module |
