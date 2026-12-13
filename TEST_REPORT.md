# Verification
4ce8b29 baseline on Node 24.22.3 passed 31 tests, TypeScript and the Pages build. Authentication tests mock Supabase. Catalog inspection and advisors ran against the real project without querying student records. No real login, RLS integration, export suite or device load result is implied.
Phase 0 passed 33 tests, TypeScript and the production subpath build.

Learning increment passed 35 tests, type checking and the Pages subpath build. tests/practice.test.mjs runs the actual migration on PGlite with simulated auth.uid and minimal isolated fixtures, including denied writes, replay, pending enrollment and separate teacher visibility. This does not exercise production Supabase or its existing RLS. tests/mobile.py ran Chromium against the local production build at 320/375/768/1024/1440, checked five numeric answers and Russian switching. No authenticated browser integration claimed.

Phase 1b: 36/36 tests, TypeScript and Pages build passed. Chromium repeated the five widths and numeric answers and verified that a PIN URL opens the guest sign-in notice. Legacy JS entry still exceeds the Vite warning threshold (about 3.72 MB before gzip).

Local PostgreSQL 17.12 with logical WAL, synthetic profiles, minimal schema and mock auth.uid: 40 independent student connections joined, then answered concurrently. Observed 40 accepted answers and exactly 10 correct in 4069 ms total for join/start/answer/finish after connections opened. This is one database run, not 40 devices or an SLA. No Supabase network, production accounts or hosted Realtime were exercised.

To reproduce use an empty disposable PostgreSQL cluster on a private /tmp Unix socket directory, port 55499, no TCP, no real records, wal_level=logical and an isolated owner matching USER. Install pg separately in the test environment. Set CHEM_TEST_SOCKET to that socket directory and run node tests/load-live.mjs. The fixture creates roles, tables and a publication. Dispose of the cluster afterwards. Never target a shared instance.

The 36 pre-merge checks passed again. On Pages the public PISA water task scored 1/1 and guest Live required authentication. ID and Analytics require separate signed-in validation. Hosted SQL has not been applied.

Round extension passed 37 tests, lint, build and Chromium guest smoke tests. PostgreSQL 17.12 on a private Unix socket ran tests/load-live.mjs with simulated identities, 40 simultaneous student connections, two teams of 20, 40 rejoins, 80 answers and 20 correct in 2811 ms excluding connection setup. No hosted load test was performed.

Phase 2 local checks: neutral valence/connectivity for 13 templates, formula masses, atom counts in five equations, limiting reactants and rejection of unsupported pairs. Chromium at 375 px opened the reaction model, tutor calculator and WebGL viewer, saved/restored methane and downloaded a PNG. Deno hosting, provider quality and external network calls are unverified. Handler tests simulate responses; quota SQL is executed on PGlite.


Phase 3 draft: helper checks against all existing lesson IDs and duration totals completed in authoring environment. Added regression tests. Full npm test, TypeScript, build, browser and export integration tests not run for this increment; do not merge before checks.
