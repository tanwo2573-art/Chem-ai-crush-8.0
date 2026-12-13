# Release gate
Review incremental PRs and obtain owner approval before merging. Test on isolated Supabase first. Back up schema and confirm migration history. Never reset production. Run README checks, verify subpath, browser workflows and privacy gates. Merging into main triggers .github/workflows/deploy.yml. Verify the matching commit, deployment job, page and JS response and test navigation on the live URL.

Rollback via a reviewed revert PR against main, then verify Pages again. Baseline 4ce8b29 includes PR #1. Keep additive database history and user rows intact. Disable new RPC access if necessary. Do not force push.
Review in order: baseline, learning, Live. Run both migrations only in an approved isolated staging environment first. Verify Publication, grants, OTP, staleness and cross-class privacy before requesting release approval.

## 2026-12-13 handover
Owner approved #2–4. Pages run 49088715095 deployed f47dfe6. It did not run SQL.
Production catalog check found nine historical migrations, no conflicting chem9 names, UUID keys and a non-global realtime publication. There is no connected staging branch or confirmed recoverable backup. This is a hold on production database changes.

1. Owner verifies last successful backup, retention, access and recovery point. Restore to an isolated environment with outbound mail disabled and restricted access. Do not attach student data to an issue. Record restore time and reconcile counts for auth users, profiles, classes, memberships, assignments, submissions and practice results. Do not recreate or overwrite accounts.
2. In an isolated test project with matching historical migrations and synthetic accounts apply 090100, 090200 then 090300 and 090400 in version order. Never run tests/db.mjs or tests/load-live.mjs against hosted projects. Check grants and advisors. Verify real authenticated student/teacher JWTs, expiry, removed/pending students, cross-class visibility, Realtime, duplicate prevention, OTP and advisor drift. Use no paid branch without permission.
3. Before production install confirm approvals, a current restore point and a quiet deployment window. Verify migration versions and compare counts before/after. Revoke access to the new RPCs and revert frontend via PR if an issue arises. Preserve new submissions. Restore from backup only under an incident plan with explicit authorization and later-write reconciliation.
