# FlowPilot

FlowPilot is being built as a multi-tenant business workflow application. This repository is intentionally separate from the existing portfolio application.

## Architecture and milestones

```text
React + Vite browser app
    | JSON API, same-origin session cookie, CSRF token
Spring Boot modular monolith (/api/v1)
    | Spring Data JPA + Flyway
MySQL 8
```

The API owns authentication, authorization, organization membership, and all future business rules. Each user belongs to one organization in this MVP. Organization context comes from the authenticated principal, never from an organization ID supplied by the browser. Passwords are BCrypt-hashed. Authentication uses an HTTP-only session cookie; state-changing requests require a CSRF token.

Implementation milestones:

1. Inspect existing workspace; agree and document architecture.
2. Create isolated project structure, MySQL configuration, migrations, and environment setup.
3. Implement registration/login/logout, role-aware principals, and organization isolation.
4. Add projects, assignments, tasks, and task history.
5. Add workflows, approvals, transitions, and audit history.
6. Add safe automation rules and deduplicated scheduled reminders.
7. Add authenticated, tenant-scoped real-time notifications.
8. Add database-backed analytics and CSV exports.
9. Expand the integrated frontend, responsive shell, and application pages.
10. Run the relevant tests, validate the user journey, and finish deployment documentation.

## Progress checklist

- [x] Inspected the existing workspace and preserved its unrelated working files and local changes.
- [x] Chose a modular Spring Boot API and React/Vite client architecture.
- [x] Created the project folders, MySQL 8 Compose service, environment template, and first Flyway migration.
- [x] Implemented persisted-user registration, login, logout, current-user, and organization endpoints.
- [x] Enforced authenticated session access, CSRF protection, role authorities, and principal-derived organization scope.
- [x] Added API error handling and focused backend unit tests.
- [x] Added a frontend login/registration flow that calls the API; it does not use mock persistence.
- [x] Backend unit tests: 3 tests passed (2 registration cases and 1 principal-derived organization lookup).
- [x] Frontend production build passed.
- [ ] Database verification: Docker/MySQL are not installed in this environment; Flyway startup and persisted authentication have not been exercised against MySQL.
- [ ] Projects, tasks, approvals, automation, notifications, analytics, and complete app navigation are not implemented yet.

## Prerequisites

- Java 21+
- Maven 3.9+
- Node.js 20+
- Docker with Compose (or a local MySQL 8 instance)

## Local development

1. Copy `.env.example` to `.env`, replace the password placeholders, then export the settings in the shell that will run the API:
   ```sh
   cp .env.example .env
   set -a
   . ./.env
   set +a
   ```
2. Start the database with `docker compose up -d mysql`.
3. In `backend/`, run `mvn spring-boot:run`.
4. In `frontend/`, copy `.env.example` to `.env`, run `npm install`, then `npm run dev`.
5. Open the Vite URL and register an organization administrator. Registration creates a new organization and its first ADMIN user in one transaction.

The API is rooted at `/api/v1`. OpenAPI UI is available at `/swagger-ui.html` while the API is running. Migrations run automatically at API startup. Do not use the sample environment values as production credentials.

## API foundation

| Method | Path | Authentication | Purpose |
| --- | --- | --- | --- |
| GET | `/api/v1/auth/csrf` | Public | Issue a CSRF token for the browser |
| POST | `/api/v1/auth/register` | Public + CSRF | Create an organization and its first administrator |
| POST | `/api/v1/auth/login` | Public + CSRF | Establish a session for a persisted user |
| POST | `/api/v1/auth/logout` | Session + CSRF | Invalidate the current session |
| GET | `/api/v1/auth/me` | Session | Return the authenticated user |
| GET | `/api/v1/organization` | Session | Return the signed-in user's organization |

For local testing, set `SESSION_COOKIE_SECURE=false`. Production must use HTTPS and `SESSION_COOKIE_SECURE=true`; configure `CORS_ALLOWED_ORIGINS` to the exact trusted origins.

## Testing

Run backend unit tests from `backend/` with `mvn test`. The current suite has 3 passing unit tests and uses mocked repositories for registration and tenant-context service behavior; it is not a MySQL integration suite. Flyway/MySQL startup and end-to-end browser authentication still need verification in an environment with Docker/MySQL.

Run the frontend production build from `frontend/` with `npm run build`.

## Known limitations

This is the first working foundation phase, not the complete FlowPilot product. Registration is the permitted self-service onboarding flow. Organization/user administration, account invitations, projects, tasks, workflow engine, automations, WebSockets, analytics, and audit trails remain subsequent milestones. No sample users or fabricated dashboard statistics are provided.
