# UTMS Manual QA Screenshot Evidence

This folder contains selected screenshots supplied for the UTMS manual QA activity.

## Evidence included

- TC001: UTMS homepage.
- TC002: Sports directory and sports navigation.
- TC003: Cricket page.
- TC004: Empty cricket tournament API response showing HTTP 200 OK and an empty array.
- TC006: Tournament request form showing required-field validation.
- TC008: Account profile and security pages.
- TC012: Workspace overview showing no organization/tournament access for the tested account.
- OBS-001: VS Code search results showing `signOut` implementation references for developer review.

## Evidence limitations

- The workspace screenshot supports the observation that the tested account had no organization or tournament assignments; it does not prove authorization enforcement for other roles.
- The `signOut` search screenshot is code-inspection evidence only. It does not prove a confirmed logout defect.
- The additional VS Code terminal screenshots showing a failed connection to `localhost:4000` were intentionally excluded because they show a failed connection and would conflict with the report's separate successful Neo4j health result.
- The supplied screenshots do not include a clearly visible PENDING confirmation, a successful Google sign-in flow, a successful Neo4j health response, a Neo4j query result, or a TCP connectivity success result. Add those only if you have the actual screenshots.
- Keep the report statuses aligned with the evidence and test execution records.

Do not upload screenshots containing passwords, access tokens, `.env` values, or private credentials.
