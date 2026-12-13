# Supabase metadata audit · 2026-12-13
Matched the active project to the host in chem81Api.ts. Read catalogs only. Nine migrations recorded remotely from 20261120080740 through 20261204105031, including classroom foundation, RPC hardening, quiz integrity and admin approval. The baseline repository has no SQL history. Never replay a fresh schema onto this project.

All 14 public tables have RLS enabled.
- profiles, classes, class_students. Approved membership and class ownership scope reads. Authenticated profile updates are column-limited to full_name, grade and preferred_language.
- teacher_assignments, assignment_submissions, chem81_quizzes, chem81_feedback, teacher_resources.
- chem81_practice_progress keyed by student_id, module_type and activity_id. Own writes are allowed. Allowed types are academy, unt, olympiad and lab3d. JSON results have a 20000-byte limit. Never issue rewards from these client scores.
- chemistry_learning_paths, chemistry_learning_progress, chemistry_question_bank, student_question_history, test_attempts.

chem81_private stores quiz_keys, super_admin, teacher_invites and teacher_requests. Keep sensitive operations behind existing RPCs. No storage buckets or storage policies and no published Realtime tables were observed. Do not infer authorization solely from metadata.
