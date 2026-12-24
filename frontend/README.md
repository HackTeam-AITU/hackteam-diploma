# HackTeam Frontend

React, TypeScript and Vite.

| Path | Contents |
|---|---|
| `src/styles` | Design tokens and base styles |
| `src/components` | Shared interface elements |
| `src/pages` | One file per page |
| `src/data` | Example content used until the API provides real data |

## Run

Node.js 20.19+ or 22.12+ is required.

```
npm install
npm run dev
```

Open http://localhost:5173. Requests to `/api` are forwarded to the backend at http://localhost:8080.

## Build

```
npm run build
```

Checks the types and writes the production files to `dist/`.

## Pages

| Address | Page |
|---|---|
| `/`, `/register`, `/login` | Home page, registration, sign-in |
| `/dashboard`, `/profile`, `/research` | Overview, profile, consent to take part in the study |
| `/hackathons`, `/hackathons/:id` | Catalog and hackathon page |
| `/teammates`, `/teammates/:id` | Recommendations and their reasons, teams looking for people |
| `/invitations`, `/trial`, `/trial/new`, `/trial/review` | Invitations and Trial Sprint |
| `/team`, `/team/new`, `/team/manage`, `/team/tasks`, `/team/submission` | Team space, team management, tasks, project submission |
| `/organizer/...` | Hackathons, teams and registered people for organizers |
| `/judge` | Project evaluation for judges |
| `/admin/users` | Users and roles |

The pages are not connected to the API yet. They use example data for 3 November 2026 from `src/data/examples.ts`. Changes stay in memory and disappear after a reload. Sign-in checks the form but not the password. The "View as" links in the footer switch between participant, organizer, judge and administrator.
