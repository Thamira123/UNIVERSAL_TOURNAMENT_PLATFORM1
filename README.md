# UNIVERSAL_TOURNAMENT_PLATFORM.

A working MVP for organizing tournaments, starting with the right side of the supplied graph schema.

## Stack

- `frontend/`: Next.js App Router with TypeScript
- `backend/`: NestJS REST API using Express
- Neo4j: graph database, run locally with Docker Compose

## User path in this MVP

1. Create an account or sign in through Clerk. A verified primary email is linked to the UTMS account.
2. Regular users submit a tournament request from their profile.
3. A platform administrator reviews the request and creates its organization and tournament. The requester becomes the organization owner and tournament owner.
4. Organization owners and admins can add organization admins and assign tournament admins. Platform administrators create organizations and tournaments; organization admins do not have permission to create new tournaments in the current API.
5. Authorized organization and tournament admins can add Cricket or High Jump events and configure their stages and rounds.
6. For Cricket group stages, choose the number of groups, participants per group, and how many advance. Groups are created with the stage. High Jump supports qualifier and final stages.

The profile shows organizations you administer. Organization pages show organization admins and tournaments. Tournament and event pages show tournament admins, events, and stage configuration.

## Start locally

Requirements: Node.js 24 (or a compatible version), npm, and a local Neo4j instance (Neo4j Desktop or Docker).

1. Copy `.env.example` to `.env`. Replace the Neo4j and platform-administrator placeholders with private development values. The sample targets the default `neo4j` database used by the provided Docker Compose configuration.
2. Start Neo4j with `docker compose up -d neo4j`. For Neo4j Desktop or another instance using a custom database name, set `NEO4J_DATABASE` to that instance's configured default database before starting the API.
3. Install dependencies from the repository root: `npm install`.
4. Start the API in one terminal: `npm run dev:backend`.
5. Start the web app in another terminal: `npm run dev:frontend`.
6. Open http://localhost:3000 and sign up. The API runs at http://localhost:4000.

On startup the API creates the unique email/id constraints and seeds the Cricket and High Jump `Sport` nodes. The backend reads root `.env` when started from the workspace scripts. The frontend uses `NEXT_PUBLIC_API_URL`, defaulting to `http://localhost:4000`.

For Clerk, configure `CLERK_SECRET_KEY` in root `.env` for the API and also in `frontend/.env.local` for the Next.js server and middleware. Set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` in `frontend/.env.local`. Set `CLERK_AUTHORIZED_PARTIES` in root `.env` to the comma-separated frontend origins permitted to call the API; for local development it defaults to the localhost origins.

## Initial platform administrator

Set `PLATFORM_ADMIN_EMAILS` to a comma-separated list of verified Clerk primary email addresses that are allowed to claim platform administrator access. Set `PLATFORM_ADMIN_INVITE_CODE` to a privately generated random value of at least 32 characters. Keep both values in the untracked root `.env` for local development, or in the deployment environment's secret store; never commit real email allowlists or invite codes.

After signing in to Clerk with a verified allowlisted email, open the profile page's Administrator account setup and submit the invite code. The frontend calls `POST /api/auth/claim-admin`; the backend compares the account email against the allowlist and checks the supplied code before assigning the `ADMIN` role. The code is shared by all allowlisted emails and is not one-time, so keep it private and rotate it after bootstrap if further claims should be disabled.

If `PLATFORM_ADMIN_EMAILS` is empty or the invite code is not configured, no account can claim platform administrator access. If an email allowlist is configured, the API requires the invite code to be at least 32 characters at startup.

## Backend API path

All endpoints below are prefixed with `/api`. Sign-up and sign-in are provided by Clerk in the frontend. Protected backend endpoints require `Authorization: Bearer <Clerk session token>`.

| Step | Endpoints |
| --- | --- |
| Account | `GET /auth/me`, `POST /auth/claim-admin` |
| Organization | `POST /organizations` (platform admin only), `GET /organizations/mine`, `GET /organizations/:id`, `POST /organizations/:id/admins` (organization owner/admin or platform admin) |
| Tournament | `POST /organizations/:id/tournaments` (platform admin only), `GET /tournaments/:id` (any authenticated user can view tournament details and event summaries), `POST /tournaments/:id/admins` (organization owner/admin or platform admin) |
| Sports pages | `GET /sports/:sportKey` (public event feed), `GET /sports/:sportKey/tournaments` (public sport-filtered tournament feed) |
| Event | `POST /tournaments/:id/events`, `GET /events/:id`, `PATCH /events/:id` |
| Stages and rounds | `POST /events/:id/stages`, `POST /stages/:id/rounds` |
| Health | `GET /health`, `GET /health/neo4j` |

The graph follows the right-side flow of the attached schema: `User ? Organization ? Tournament ? Event ? Stage ? Group/Round`, with `Sport` and event category connected to events. Organization and tournament admin permissions are stored as graph relationships. Neo4j operations use managed read/write transactions. Tournament detail reads require authentication but do not enforce organization membership; all authenticated users can read tournament details and event summaries. Event detail reads are limited to platform administrators, tournament admins, organization owners/admins, and the tournament requester. Organization workspaces require organization membership or platform administrator access.

## Next backend steps

The current MVP saves organizations, tournaments, events, stages, groups, and rounds in Neo4j and connects those flows to the frontend. To complete the rest of the schema, continue in this order:

1. Add participant/person records and team/member management, with different enrollment rules for team Cricket and individual High Jump.
2. Add stage participants and group/round assignments; validate capacity and prevent duplicate enrollment.
3. Add match/attempt result entry and event, sport, and tournament points with configurable scoring rules.
4. Add standings, qualification/advancement between stages, audit history, and automated API/permission tests.
5. Before production, configure rate limits and deployment secrets, and verify the Clerk and Neo4j setup for the deployed origins.

Participant rosters, player management, match results, and points are not implemented in the backend. Team and match screens are browser-local previews. Clerk manages user sessions; the frontend obtains Clerk session tokens and sends them as bearer tokens to the API rather than storing an application JWT in `localStorage`. Do not expose Neo4j credentials or Clerk secret keys to the browser.
## If signup cannot reach the API

The browser app, API, and Neo4j database are three separate processes. Start Neo4j first and confirm `.env` points to its Bolt address (default `bolt://localhost:7687`). Then run `npm run dev:backend` from either the repository root or the `backend/` folder, and run `npm run dev:frontend` in a second terminal from the repository root. Check `http://localhost:4000/api/health` for the API and `http://localhost:4000/api/health/neo4j` for the database connection. If port 4000 is closed, the API is not running. If `/api/health` is healthy but `/api/health/neo4j` returns an error, the API is running and the database is still unavailable. Signup and other database actions return a clear 503 message until Neo4j is started and the `.env` credentials match. The API retries its schema setup when a later database request comes in.
