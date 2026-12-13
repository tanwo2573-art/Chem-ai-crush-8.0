# CHEM AI CRUSH 10.0 — incremental delivery

Owner requested 16 updates with existing design, URL and Supabase records preserved, tests before deployment.

| Module | Increment status |
|---|---|
| SUPABASE FULL | Production metadata audited; 5 v9 migrations absent; backup/restore availability not verified; no write |
| CHEM PARENT + COMMUNITY | Pending; require secure role/link/moderation and storage design |
| CHEM SMART CLASS | Initial local classroom controller, timer, seat-number groups, lesson references |
| CHEM CINEMA | Pending; original media production and hosting |
| CHEM AI SCANNER | Pending; secure image handling and provider approval |
| CHEM AR | Pending; device compatibility and fallback |
| CHEM DETECTIVE | 5 authored self-check cases |
| CHEM TOURNAMENT | Pending; depends on hosted Live |
| CHEM LIBRARY | Search/filter/download existing 229 Academy modules |
| CHEM STEM | 3 project notebook templates with actual user-entered observations |
| CHEM CAREER | 6 career introductions linked to Academy |
| CHEM TEACHER PORTFOLIO | Pending; verified evidence and access control |
| CHEM ADAPTIVE | Topic diagnostic with rule-based revision suggestions; not AI or formal grading |
| CHEM ADMIN PRO | Pending; existing admin preserved; audit authorization first |
| CONTENT PRO | Pending authoritative KTZH documents and scientific review; incremental content added |
| DESIGN 3D PRO | Existing palette preserved, initial dimensional CSS for classroom; full original assets pending |

All new features are local/self-study except teacher navigation using existing auth. No student data stored or fabricated. Interface content in Kazakh; complete Russian translation pending. No new service costs. Tests and production deployment must pass before claiming release.

## Database gate
Production schema read-only inspection on 2026-12-13: existing profiles, classes, class_students and practice_progress columns match prerequisites; role column not writable by authenticated users; Supabase Realtime publication exists. chem9_private schema and 5 new migrations absent. No backup management tool or verified restore point available. Do not apply migrations until backup/restore and actual role-isolated integration tests can be established. Do not expose answer keys or private data. Keep paid services disabled.

## Next order
1. Establish verified backup and isolated integration test; deploy reviewed v9 migrations, real role tests.
2. Parent and Community, then admin moderation and portfolio.
3. Tournament, AR, Cinema and Scanner with genuine capability and fallbacks.
4. Curriculum review, question bank and original 3D assets, regression suite.
