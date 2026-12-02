# Frontend

Next.js App Router application. Keep pages, layouts, reusable UI, and browser-side API clients here. Use `NEXT_PUBLIC_API_URL` for the public API origin; never put database credentials in this workspace.

Run from the repository root with `npm run dev:frontend`.

The homepage currently uses sample tournament, score, and story data in src/app/page.tsx; its sport filters, search, calendar layout toggle, mobile menu, and event detail dialog are interactive previews.

For Clerk, copy `.env.local.example` to `.env.local` in this folder and set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` from your Clerk application. The publishable key is public; keep the secret key unprefixed and private. The frontend server and middleware need the secret key in this file, and the backend also needs it in the repository-root `.env` to verify sessions and read Clerk user records. Set `CLERK_AUTHORIZED_PARTIES` in the root `.env` to the frontend origins allowed to call the API.
