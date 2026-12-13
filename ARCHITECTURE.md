# Architecture
At 4ce8b29, AppShell selects React workspaces. AuthProvider installs chem81Api before rendering. Its fetch adapter handles selected /api routes via Supabase Auth, PostgREST and RPC. Session credentials live in sessionStorage. Express in server.ts has a separate local JSON store and AI route. GitHub Pages hosts dist only. Do not assume Express, atom persistence or its AI endpoint exists there.

Academy uses yearLessons plus suggestedObjectives. Guest results use localStorage. Signed-in practice uses chem81_practice_progress. The 2026 catalogue and older topic bank have separate scoring and history. Teacher assessments use assignments, quizzes and submissions. Legacy atom and laboratory rendering use Three.js. The ZIP under src/auth is historical, not a migration.

src/v9/contracts.ts defines the score read model. Preserve the tuple of student, source and activity ID for aggregates. Attempts need unique server IDs. Recompute permissions at the database and never accept XP or roles from browser events. Use the existing profile as the identity root. See DATABASE_SCHEMA.md.

Learning.tsx and Live.tsx are lazy imports. Live listens for a scoped change signal, then fetches an authorized snapshot through chem9_live. Five-second polling also refreshes snapshots. The client clock is display-only. The report reads up to 500 recent submitted answers from finished rooms via chem9_live_scores. Browser session storage holds a per-user room ID for reconnect. Login is required for PIN links.
