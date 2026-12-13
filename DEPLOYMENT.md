# Release gate
Review incremental PRs and obtain owner approval before merging. Test on isolated Supabase first. Back up schema and confirm migration history. Never reset production. Run README checks, verify subpath, browser workflows and privacy gates. Merging into main triggers .github/workflows/deploy.yml. Verify the matching commit, deployment job, page and JS response and test navigation on the live URL.

Rollback via a reviewed revert PR against main, then verify Pages again. Baseline 4ce8b29 includes PR #1. Keep additive database history and user rows intact. Disable new RPC access if necessary. Do not force push.
Review in order: baseline, learning, Live. Run both migrations only in an approved isolated staging environment first. Verify Publication, grants, OTP, staleness and cross-class privacy before requesting release approval.
