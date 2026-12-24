# HackTeam — UX/UI Design

**Issue:** [HACK-8 — Design UX/UI Prototype](https://hackteam-aitu-2027.youtrack.cloud/issue/HACK-8)  
**Updated:** 25 December 2026  
**Status:** All screens are implemented in [`frontend/`](../frontend/README.md) with example data. The API is not connected and no usability session has been held.

## 1. Purpose and scope

This document describes the current interface of HackTeam: its screens, journeys, rules and visual system. The source of truth is the code in `frontend/`. The screenshots are taken from the running application.

The design replaces the dark neon Figma prototype of October 2026 (section 10). Design inputs are the [requirements](requirements.md), [student research](user-research.md), [competitor analysis](competitor-analysis.md) and [research design refinements](research-design-refinements.md).

People, events, scores, tasks and dates in the interface are examples for 3 November 2026. They are not research observations, results of the matching algorithm or production records. Changes stay in memory and disappear after a reload.

## 2. Idea

The main object is the **participant badge** that everyone wears at a hackathon. A badge shows a name, skills and a role. A team is a row of badges, and an open role is a badge without a name.

The second element is the **square**. It is the unit for everything that can be counted: matching points, registered people, finished tasks, free hours, days in the calendar. Each avatar is also a pattern of squares, built from the name.

## 3. Screens

| No. | Screen | Address | Covers | Screenshots |
|---|---|---|---|---|
| 01 | Home page | `/` | What HackTeam does, the next events, an explained match, the Trial Sprint idea | [Desktop](images/ui/01-home.png) · [Phone](images/ui/mobile/01-home.png) |
| 02 | Registration | `/register` | FR-01. The badge on the right fills in while the person types | [Desktop](images/ui/02-register.png) · [Phone](images/ui/mobile/02-register.png) |
| 03 | Sign-in | `/login` | FR-02 | [Desktop](images/ui/03-sign-in.png) · [Phone](images/ui/mobile/03-sign-in.png) |
| 04 | Overview | `/dashboard` | Five steps from registration to submission, own tasks, everything that waits for an answer | [Desktop](images/ui/04-overview.png) · [Phone](images/ui/mobile/04-overview.png) |
| 05 | My profile | `/profile` | FR-06 to FR-11. Roles, skills, free hours, preferences, who sees what | [Desktop](images/ui/05-profile.png) · [Phone](images/ui/mobile/05-profile.png) |
| 06 | Consent to the study | `/research` | FR-60. Separate from the account, can be changed at any time | [Desktop](images/ui/06-research-consent.png) · [Phone](images/ui/mobile/06-research-consent.png) |
| 07 | Hackathon catalog | `/hackathons` | FR-42. Search, format, open registration, calendar | [Desktop](images/ui/07-hackathons.png) · [Phone](images/ui/mobile/07-hackathons.png) |
| 08 | Hackathon page | `/hackathons/:id` | FR-43, FR-44. Dates on a timeline, team size, registration and withdrawal | [Desktop](images/ui/08-hackathon.png) · [Phone](images/ui/mobile/08-hackathon.png) |
| 09 | People for my team | `/teammates` | FR-19, FR-22, FR-26. Reasons first, score second | [Desktop](images/ui/09-teammates.png) · [Phone](images/ui/mobile/09-teammates.png) |
| 10 | Teams looking for people | `/teammates?show=teams` | UR-03. Open roles of other teams and "Ask to join" | [Desktop](images/ui/10-teams-looking.png) · [Phone](images/ui/mobile/10-teams-looking.png) |
| 11 | Why this person | `/teammates/:id` | FR-20, FR-23. 100 squares for 100 points, four criteria, shared free hours | [Desktop](images/ui/11-match.png) · [Phone](images/ui/mobile/11-match.png) |
| 12 | The same with missing data | `/teammates/:id` | Unknown points are dashed and are not counted as zero | [Desktop](images/ui/12-match-unknown-data.png) · [Phone](images/ui/mobile/12-match-unknown-data.png) |
| 13 | Invitations | `/invitations` | FR-15, FR-16. Invitations received, requests to the own team, everything sent | [Desktop](images/ui/13-invitations.png) · [Phone](images/ui/mobile/13-invitations.png) |
| 14 | Trial Sprint invitation | `/trial/new?with=:id` | FR-28. One task, days, hours per person | [Desktop](images/ui/14-new-trial-sprint.png) · [Phone](images/ui/mobile/14-new-trial-sprint.png) |
| 15 | Trial Sprint | `/trial` | FR-30 to FR-32, FR-37, FR-38. Working days, tasks, agreements, work links | [Desktop](images/ui/15-trial-sprint.png) · [Phone](images/ui/mobile/15-trial-sprint.png) |
| 16 | Trial Sprint decision | `/trial/review` | FR-34 to FR-36. Private notes and a separate decision | [Desktop](images/ui/16-trial-decision.png) · [Phone](images/ui/mobile/16-trial-decision.png) |
| 17 | Team that is still forming | `/team` | FR-24. Members, free place, who has decided and who has not | [Desktop](images/ui/17-team-forming.png) · [Phone](images/ui/mobile/17-team-forming.png) |
| 18 | Confirmed team | `/team` | FR-46. Contacts, progress, agreements | [Desktop](images/ui/18-team-confirmed.png) · [Phone](images/ui/mobile/18-team-confirmed.png) |
| 19 | Create a team | `/team/new` | FR-13, FR-14. The number of roles follows the team size of the hackathon | [Desktop](images/ui/19-create-team.png) · [Phone](images/ui/mobile/19-create-team.png) |
| 20 | Manage the team | `/team/manage` | FR-14, FR-17. Only for the leader | [Desktop](images/ui/20-manage-team.png) · [Phone](images/ui/mobile/20-manage-team.png) |
| 21 | Tasks | `/team/tasks` | FR-47. To do, In progress, Done | [Desktop](images/ui/21-tasks.png) · [Phone](images/ui/mobile/21-tasks.png) |
| 22 | Project submission | `/team/submission` | FR-48 to FR-50. Checklist of what is ready | [Desktop](images/ui/22-submission.png) · [Phone](images/ui/mobile/22-submission.png) |
| 23 | Organizer overview | `/organizer` | FR-45. Places taken, confirmed teams, people without a team | [Desktop](images/ui/23-organizer.png) · [Phone](images/ui/mobile/23-organizer.png) |
| 24 | Create or edit a hackathon | `/organizer/hackathons/new`, `/organizer/hackathons/:id/edit` | FR-40, FR-41. A draft needs only a name | [Desktop](images/ui/24-hackathon-form.png) · [Phone](images/ui/mobile/24-hackathon-form.png) |
| 25 | Teams of a hackathon | `/organizer/hackathons/:id` | FR-45. Members, team status, project, points from the judge | [Desktop](images/ui/25-event-teams.png) · [Phone](images/ui/mobile/25-event-teams.png) |
| 26 | People without a team | `/organizer/hackathons/:id?show=people` | FR-45. Names, emails, registration dates | [Desktop](images/ui/26-event-people.png) · [Phone](images/ui/mobile/26-event-people.png) |
| 27 | Project evaluation | `/judge` | FR-51. The work of a judge, not of the organizer | [Desktop](images/ui/27-judge.png) · [Phone](images/ui/mobile/27-judge.png) |
| 28 | Users and roles | `/admin/users` | FR-56. The administrator gives and takes roles | [Desktop](images/ui/28-users-and-roles.png) · [Phone](images/ui/mobile/28-users-and-roles.png) |

### States and dialogs

| State | What it shows |
|---|---|
| [Invite to the team](images/ui/states/invite-to-team.png) | Role and message. The place stays reserved until the person answers |
| [Reserved place](images/ui/states/place-reserved.png) | "Accept" is disabled with a reason while the last place is held for someone else |
| [Ask to join](images/ui/states/ask-to-join.png) | The role is chosen from the open roles of the team |
| [Remove a member](images/ui/states/remove-member.png) | Explains what the person loses and whether the team stays confirmed |
| [Pass leadership and leave](images/ui/states/pass-leadership-and-leave.png) | A leader chooses the next leader first |
| [No team yet](images/ui/states/no-team.png) | Replaces the team pages until the person has a team |
| [Role limit](images/ui/states/role-limit.png) | The limit comes from the team size of the chosen hackathon |
| [Draft without dates](images/ui/states/draft-without-dates.png) | "Not set" in place of missing dates |
| [Empty search](images/ui/states/empty-search.png) | Explains the empty result and offers to clear the filters |
| [Registration errors](images/ui/states/register-errors.png) | Each error is next to its field, the focus moves to the first one |
| [Project submitted](images/ui/states/project-submitted.png) | What was sent and until when it can be changed |
| [Evaluation saved](images/ui/states/evaluation-saved.png) | The team does not see the points before the results are published |
| [Phone menu](images/ui/states/phone-menu.png) | All sections, including those that are not in the bottom bar |

## 4. Navigation

| Role | Sections |
|---|---|
| Visitor | Explore hackathons, Sign in, Get started |
| Participant | Overview, Hackathons, Find teammates, Invitations, Trial Sprint, My team, profile |
| Organizer | Overview, Create hackathon |
| Judge | Evaluate projects |
| Administrator | Users and roles |

On a phone the sections move into a menu, and participants also have a bottom bar with five items.

The "View as" links in the footer switch between the role interfaces while there is no sign-in. They do not grant permissions. The backend must check the role on every request.

## 5. Journeys

### Participant

1. Open a hackathon from the home page or the catalog and register for it.
2. Find a team in one of three ways: accept an invitation, ask a team to join, or create a team.
3. Open a recommended person and read why they are recommended.
4. As a leader, invite the person to the team or offer a Trial Sprint first.
5. In a Trial Sprint, do one small task together and then decide separately whether to join.
6. When the team is confirmed, work with the task board and submit the project before the deadline.

### Team leader

1. Create a team: hackathon, name, goal, open roles and skills for each role.
2. Invite people and answer requests to join. Both are on the Invitations page.
3. Use "Manage team" to change the name, goal and open roles, make another member the leader, or remove a member.
4. Pass leadership before leaving. The last member disbands the team.

### Organizer

1. Create a hackathon. A draft can be saved with only a name.
2. Fill in the checklist and publish the hackathon.
3. Watch registrations, teams that need more people, and people without a team.
4. After the event, see projects and the points from the judge.

### Judge

1. Choose a submitted project and open its repository and demo.
2. Give 1 to 10 points for each criterion and write feedback.
3. Save. An evaluation can be saved only when every criterion has points.

### Administrator

Find a person by name or email and change their roles.

## 6. Interface rules

**Matching**

- Reasons come first, the score second.
- The score is not a rating of the person and does not promise that the team will work well. The page says so.
- Missing data is shown as "Not known". Its points are left out of the total ("58 of 80 points we know") and are not counted as zero.
- A person without history is shown without history, not with a low score.

**Teams**

- A person has one team per hackathon.
- Members and unanswered invitations together cannot exceed the largest team size.
- An invitation to the team makes the person a member as soon as they accept. A Trial Sprint does not: joining is a separate decision.
- A participant without a team can ask to join a team with a free place. The leader answers. A request does not reserve a place.
- A team is confirmed as soon as it has the minimum number of members and returns to "still forming" when it falls below. There is no separate confirmation step. People in a Trial Sprint are not members yet.
- The rules match the [data model and API contracts](data-model-and-api.md).
- Unfinished tasks of a person who left go to the leader.

**Privacy**

- Trial Sprint notes are private and never appear in a profile.
- Exact free hours are visible only if the person allows it.
- Organizers see names, emails and registration dates. They do not see Trial Sprint notes.
- Consent to the study is separate from the account. The product works the same with either answer.

## 7. Visual system

The values are in [`tokens.css`](../frontend/src/styles/tokens.css).

| Token | Value | Use |
|---|---|---|
| Ink | `#0E1A33` | Text, marks of finished steps |
| Muted | `#42506E` | Secondary text |
| Page | `#FFFFFF` | Background |
| Surface | `#E4EBF7` | Panels |
| Primary | `#1B45E0` | Main actions, selected items, filled squares |
| Amber | `#FFB45C` | Trial Sprint and design roles, always with dark text |
| Danger | `#B3261E` | Errors, removing and leaving |
| Control line | `#5D6B8A` | Borders of fields and buttons |

- **Font:** Onest for the whole interface.
- **Corners:** 14 px for small buttons, 18 px for controls, 26 px for cards, 34 px for panels. There are no sharp corners.
- **Controls:** at least 44 px high on a phone.
- **Motion:** 160 to 420 ms. Pages and panels appear softly, badges drop in on their lanyards. All of it is switched off when the system asks for reduced motion.

### Contrast

| Pair | Ratio | Needed |
|---|---|---|
| Ink on page / on surface | 17.29 / 14.43 | 4.5 |
| Muted on page / on surface | 8.06 / 6.73 | 4.5 |
| Primary on page / on surface | 7.06 / 5.89 | 4.5 |
| Danger on page | 6.54 | 4.5 |
| Ink on amber | 9.83 | 4.5 |
| Control line on page / on surface | 5.34 / 4.45 | 3 |

## 8. Accessibility and screen sizes

- Every field has a visible label. Errors are written next to the field and connected to it.
- The focus is always visible and moves to the page content after navigation and into a dialog when it opens.
- Color is never the only sign: each status also has text.
- Free hours can be changed from the keyboard as well as with a mouse or finger.
- Long tables turn into labeled cards on a phone.

Checked on 25 December 2026 in a Chromium browser with scripts:

- 29 addresses at 1440, 1100 and 390 px: no horizontal overflow, no console errors, no controls lower than 44 px on the phone width.
- The participant menu stays on one line from 961 px up. Below that it becomes a menu button.
- Scenarios: draft without dates, invitations and requests with their limits, joining and leaving, removing a member, passing leadership, role limits, evaluation, people without a team.

These checks do not replace a usability session. A second browser engine (NFR-15) and a screen reader have not been checked.

## 9. Review

Findings of the team review of the frontend, December 2026:

| Finding | Change |
|---|---|
| A draft with only a name led to a blank page | Missing dates are stored as `null` and shown as "Not set" |
| A leader could not see or answer requests to join | Requests on Invitations, on the team page and in Overview, with Accept and Decline |
| A person could be invited only to a Trial Sprint | A direct invitation to the team (FR-15, FR-16). The Trial Sprint is optional |
| A team could not be managed | Manage team page, removing, leaving, passing leadership (FR-14, FR-17) |
| The organizer did not see people without a team | A separate list with emails and registration dates (FR-45) |
| Projects were evaluated by the organizer | A judge has their own interface. The organizer sees the points (FR-51) |
| The role limit was always 3 | It follows the largest team size of the hackathon |
| The menu wrapped to two lines at about 1100 px | One line at every width where it is shown |

The changes wait for a second review.

### Questions for a usability session

1. Does a participant understand the difference between a Trial Sprint and membership?
2. Are the reasons of a recommendation clear without help?
3. Can a leader answer a request, invite a person and pass leadership?
4. Can an organizer publish an event and find people without a team?
5. Are empty, error and success states clear?
6. Can people reach everything they need on a phone?

No usability results are claimed yet.

## 10. Earlier prototype

The first version was an interactive Figma prototype with a dark background, fuchsia accents and pixel headings: [HackTeam — UX/UI Prototype](https://www.figma.com/design/8bzbLOmT1FdyWSTS0ABgdy?node-id=5-2). Its exports are kept in [`images/ux-prototype`](images/ux-prototype) as a record of the design process. They do not show the current interface.

Main reasons for the change:

- The borders of fields and cards had a contrast of 1.43 to 1, while 3 to 1 is needed, and cards merged with the background.
- Pixel headings wrapped awkwardly on a phone, so parts of the prototype already used a plain font.
- The matching page had no picture of how the score is formed.
- Several screens from the requirements were missing: team announcements, creation of a Trial Sprint, consent to the study, roles for the administrator, visibility of the profile.
