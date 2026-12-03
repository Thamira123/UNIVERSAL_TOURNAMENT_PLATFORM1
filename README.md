# Universal Tournament Platform

A working MVP for organizing tournaments, starting with the right side of the supplied graph schema.

## Stack

- `frontend/`: Next.js App Router with TypeScript
- `backend/`: NestJS REST API using Express
- Neo4j: graph database, run locally with Docker Compose

## User and administrator access

1. Regular users create an account and see only their own profile, organization memberships, tournament access, and submitted requests.
2. Users browse public sports and competitions, then submit a private tournament request from their profile dashboard.
3. A platform administrator reviews requests in `/admin`. Approving a request creates its organization and tournament and gives the requester read access to that tournament. The administrator owns and manages the created workspace.
4. Administrators can see the account directory, all organizations, all tournaments, and all requests. Only administrators can create platform organizations and new tournaments directly.
5. Administrators and authorized workspace managers can add events and configure stages. Cricket supports group stage, round robin, knockout, qualifier, and final; High Jump supports qualifier and final.

Set `PLATFORM_ADMIN_EMAILS` in the root `.env` to trusted administrator email addresses, and set `PLATFORM_ADMIN_INVITE_CODE` to a private random value at least 32 characters long. After linking a Clerk account with a verified allowlisted email, enter the code under administrator account setup on the profile. Keep this code private; users whose email is not on the allowlist cannot claim administrator access.

The profile shows organizations you administer. Organization pages show organization admins and tournaments. Tournament and event pages show tournament admins, events, and stage configuration.

## Start locally

Requirements: Node.js 24 (or a compatible version), npm, and a local Neo4j instance (Neo4j Desktop or Docker).

1. Copy `.env.example` to `.env`. Set `NEO4J_PASSWORD` and configure `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` from your Clerk application. The defaults target the Neo4j Desktop instance at `neo4j://127.0.0.1:7687`, using its `ums` database. Copy `frontend/.env.local.example` to `frontend/.env.local` and add your Clerk publishable key there; keep the Clerk secret only in the root `.env`.
2. Start the `UMS` local instance in Neo4j Desktop, or run `docker compose up -d neo4j` and change `NEO4J_DATABASE` to `neo4j` for the Docker default.
3. Install dependencies from the repository root: `npm install`.
4. Start the API in one terminal: `npm run dev:backend`.
5. Start the web app in another terminal: `npm run dev:frontend`.
6. Open http://localhost:3000 and sign up. The API runs at http://localhost:4000.

On startup the API creates the unique email/id constraints and seeds the Cricket and High Jump `Sport` nodes. The backend reads root `.env` when started from the workspace scripts. The frontend uses `NEXT_PUBLIC_API_URL`, defaulting to `http://localhost:4000`.

## Backend API path

All endpoints below are prefixed with `/api`. Sign-up and login use Clerk in the website. Protected API endpoints require a verified Clerk session in `Authorization: Bearer <token>`.

| Step | Endpoints |
| --- | --- |
| Account | `GET /auth/me`, `POST /auth/claim-admin` (allowlisted verified email and setup code; identity via Clerk) |
| User requests | `POST /tournament-requests`, `GET /tournament-requests/mine` |
| Platform administration (admin only) | `GET /admin/users`, `GET /admin/organizations`, `GET /admin/tournaments`, `GET /admin/tournament-requests`, `PATCH /admin/tournament-requests/:id/approve`, `PATCH /admin/tournament-requests/:id/reject` |
| Organization | `POST /organizations` (admin only), `GET /organizations/mine`, `GET /organizations/:id`, `POST /organizations/:id/admins` |
| Tournament | `POST /organizations/:id/tournaments` (admin only), `GET /tournaments/:id`, `POST /tournaments/:id/admins` |
| Sports pages | `GET /sports/:sportKey` (public event feed), `GET /sports/:sportKey/tournaments` (public sport-filtered tournament feed) |
| Event | `POST /tournaments/:id/events`, `GET /events/:id`, `PATCH /events/:id` |
| Stages and rounds | `POST /events/:id/stages`, `POST /stages/:id/rounds` |
| Health | `GET /health`, `GET /health/neo4j` |

The graph follows the right-side flow of the attached schema: `User ? Organization ? Tournament ? Event ? Stage ? Group/Round`, with `Sport` and event category connected to events. Organization and tournament admin permissions are stored as graph relationships. Neo4j operations use managed read/write transactions.

## Next backend steps

The current MVP saves organizations, tournaments, events, stages, groups, and rounds in Neo4j and connects those flows to the frontend. To complete the rest of the schema, continue in this order:

1. Add participant/person records and team/member management, with different enrollment rules for team Cricket and individual High Jump.
2. Add stage participants and group/round assignments; validate capacity and prevent duplicate enrollment.
3. Add match/attempt result entry and event, sport, and tournament points with configurable scoring rules.
4. Add standings, qualification/advancement between stages, audit history, and automated API/permission tests.
5. Before production, configure Clerk production instances and authorized frontend origins, add API rate limits, and manage deployment secrets securely.

Participant rosters, match results, and points are not implemented yet. Do not expose Clerk secret keys or Neo4j credentials to the frontend. See [backend/README.md](backend/README.md) for Clerk account linking and migration details.
## If signup cannot reach the API

The browser app, API, and Neo4j database are three separate processes. Start Neo4j first and confirm `.env` points to its Bolt address (default `bolt://localhost:7687`). Then run `npm run dev:backend` from either the repository root or the `backend/` folder, and run `npm run dev:frontend` in a second terminal from the repository root. Check `http://localhost:4000/api/health` for the API and `http://localhost:4000/api/health/neo4j` for the database connection. If port 4000 is closed, the API is not running. If `/api/health` is healthy but `/api/health/neo4j` returns an error, the API is running and the database is still unavailable. Signup and other database actions return a clear 503 message until Neo4j is started and the `.env` credentials match. The API retries its schema setup when a later database request comes in.
