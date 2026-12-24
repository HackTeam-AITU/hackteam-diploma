# HackTeam Backend

Java 21, Spring Boot 4, PostgreSQL 17, Flyway. A modular monolith: each package under `kz.aitu.hackteam` is one module.

| Package | Responsibility |
|---|---|
| `identity` | Accounts, login sessions, platform roles, user administration |
| `audit` | Append-only record of security-relevant actions |
| `config` | Access rules for the whole API |
| `common` | Shared error format and validation |

Profiles, hackathons, teams, matching, Trial Sprint, workspace and submissions are added as separate packages next to these.

## Run

Java 21 is the only prerequisite. Use `.\mvnw.cmd` on Windows and `./mvnw` on macOS or Linux.

**Quick start on a temporary database.** Nothing to install or configure; data is lost on exit:

```
.\mvnw.cmd spring-boot:test-run
```

**With a permanent database.** Create a PostgreSQL role and database named `hackteam`, copy `.env.example` to `.env`, fill in the passwords, then:

```
.\mvnw.cmd spring-boot:run
```

Flyway creates the tables on startup. The first administrator is created from `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

API documentation: http://localhost:8080/swagger-ui.html

## Test

```
.\mvnw.cmd test
```

The tests start their own temporary PostgreSQL. Test names carry the scenario numbers from the [evaluation plan](../docs/evaluation-plan.md).

## API

| Method | Path | Access | Requirement |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Everyone | FR-01 |
| POST | `/api/v1/auth/login` | Everyone | FR-02 |
| POST | `/api/v1/auth/logout` | Signed in | FR-03 |
| GET | `/api/v1/auth/me` | Signed in | FR-02 |
| GET | `/api/v1/admin/users` | Administrator | FR-56 |
| PUT | `/api/v1/admin/users/{id}/roles` | Administrator | FR-56, FR-59 |

- The session is kept in an HttpOnly cookie. Every POST, PUT, PATCH and DELETE must send the value of the `XSRF-TOKEN` cookie in the `X-XSRF-TOKEN` header; the first GET request returns that cookie.
- Errors use the `application/problem+json` format. Validation errors list the wrong fields in `errors`.

## Adding a module

The tables, endpoints and owners are agreed in [Data Model and API Contracts](../docs/data-model-and-api.md).

1. Create a package next to `identity` and a new migration `V2__...sql`. Never edit a migration that is already merged.
2. Every endpoint requires login by default. Open or restrict it in `SecurityConfig`.
3. Get the current user with `@AuthenticationPrincipal AccountPrincipal`. Check on the server that they own the resource.
