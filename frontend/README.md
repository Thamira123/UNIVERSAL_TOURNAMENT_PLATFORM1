# Frontend

Next.js App Router application. Keep pages, layouts, reusable UI, and browser-side API clients here. Use `NEXT_PUBLIC_API_URL` for the public API origin; never put database credentials in this workspace.

Run from the repository root with `npm run dev:frontend`.

The homepage currently uses sample tournament, score, and story data in src/app/page.tsx; its sport filters, search, calendar layout toggle, mobile menu, and event detail dialog are interactive previews.

For Clerk, copy `.env.local.example` to `.env.local` in this folder and set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` from your Clerk application. The publishable key is public; keep the secret key unprefixed and private. The frontend server and middleware need the secret key in this file, and the backend also needs it in the repository-root `.env` to verify sessions and read Clerk user records. Set `CLERK_AUTHORIZED_PARTIES` in the root `.env` to the frontend origins allowed to call the API.

## Initial platform administrator

Set `PLATFORM_ADMIN_EMAILS` in the repository-root `.env` to a comma-separated list of verified primary Clerk email addresses allowed to claim platform administrator access. Set `PLATFORM_ADMIN_INVITE_CODE` there to a privately generated random value of at least 32 characters. Keep both values in the untracked root `.env` for local development, or in your deployment secret store; never commit real email allowlists or invite codes. The tracked root `.env.example` contains safe placeholders for both settings.

After signing in with an allowlisted verified email, open the Administrator account setup form on the profile page and submit the invite code. The frontend sends it to `POST /api/auth/claim-admin`; the backend checks the account email and code before assigning the `ADMIN` role. The invite code is shared across allowlisted emails and is not one-time. Rotate or remove the allowlist/code after bootstrap if further claims should be disabled. An empty allowlist or missing code prevents claims; when an allowlist is configured, the API requires an invite code of at least 32 characters at startup.

Organization and tournament creation are restricted to platform administrators. Organization owners/admins can add organization admins and assign tournament admins; organization owners/admins and tournament admins can manage events and stage configuration. Any authenticated user can read tournament details and event summaries, without organization-membership checks. Event detail reads are limited to platform administrators, tournament admins, organization owners/admins, and the tournament requester. Organization workspaces require organization membership or platform administrator access.
