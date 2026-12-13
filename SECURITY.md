# Security review
Supabase advisors on 2026-12-13 flagged leaked password protection disabled and four private RLS tables without policies. Preserve default denial. Review password protection availability with the owner before changing plans. Performance findings include 6 unindexed foreign keys, 2 auth init plans, 12 unused indexes, 4 overlapping permissive policies and 2 duplicate index findings. Review workload before tuning.

Never store secrets or service credentials in Vite. Treat browser progress and local storage as untrusted. Run isolated two-student, two-teacher, parent, administrator and storage authorization checks before release. Production OTP, abuse limits and isolation remain unverified. Do not publish private rankings.
