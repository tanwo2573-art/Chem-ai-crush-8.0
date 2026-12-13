# Supabase metadata audit · 2026-12-13
Matched the active project to the host in chem81Api.ts. Read catalogs only. Nine migrations recorded remotely from 20261120080740 through 20261204105031, including classroom foundation, RPC hardening, quiz integrity and admin approval. The baseline repository has no SQL history. Never replay a fresh schema onto this project.

All 14 public tables have RLS enabled.
- profiles, classes, class_students. Approved membership and class ownership scope reads. Authenticated profile updates are column-limited to full_name, grade and preferred_language.
- teacher_assignments, assignment_submissions, chem81_quizzes, chem81_feedback, teacher_resources.
- chem81_practice_progress keyed by student_id, module_type and activity_id. Own writes are allowed. Allowed types are academy, unt, olympiad and lab3d. JSON results have a 20000-byte limit. Never issue rewards from these client scores.
- chemistry_learning_paths, chemistry_learning_progress, chemistry_question_bank, student_question_history, test_attempts.

chem81_private stores quiz_keys, super_admin, teacher_invites and teacher_requests. Keep sensitive operations behind existing RPCs. No storage buckets or storage policies and no published Realtime tables were observed. Do not infer authorization solely from metadata.

Proposed 20261213090100_chem9_practice.sql adds an RLS best-result table and chem9_answer RPC. Only a student can submit. The RPC recomputes answers and never downgrades a solved row. Each distinct solved version yields 10 practice XP on read. It is not a credential or evidence of independent work. No writes to legacy progress. Apply only after review in staging. No production migration performed.

20261213090200_chem9_live.sql proposes a separate private schema for rooms, players and rate counters, keyed to existing UUID profiles and classes. Only chem9_signal(room,rev) is added to an existing non-global Realtime publication. Verify the publication is present and scoped before deployment. The RLS membership helper is outside the exposed schema. The public RPCs use a fixed search path and resolve identity via auth.uid(). Signals contain no answers. No legacy table changes. Review grants, retention of closed sessions, publication settings and advisor output in staging before approval.

Proposed 090300 replaces the numeric answer function with 15 supported task keys. 090400 adds versioned round settings, team and score fields, a private RLS round log, a server-validated advance operation and chem9_round_scores. Does not rewrite old migrations. Test against an isolated clone before applying. A removed participant cannot rejoin. Existing practice and classroom data remain separate.

090500 proposes per-profile, UTC-daily inference counters in the private schema. No tutor messages or prompts are persisted. Activation depends on an owner-approved staging test. The function is not deployed.
