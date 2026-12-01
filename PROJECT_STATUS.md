# Project status · December 1, 2026

**Working release:** recruiter demo deployed publicly, portable PostgreSQL edition published and tested in CI. The original implementation brief contains additional enterprise capabilities. This is a portfolio release with the boundaries below.

| Area | Implemented | Remaining |
| --- | --- | --- |
| Public deployment | HTTPS Worker with persistent D1 storage, isolated 24-hour recruiter sessions, public source repository | Managed hosting for the FastAPI/PostgreSQL edition requires account authorization. |
| Team access | Portable login, employee/engineer/admin roles, admin provisioning, member list and account audit | Recovery, role reassignment and external identity provider integration. No administrative credentials in the public demo. |
| Ticket workflow | Eight statuses, assignment, priority and severity at creation, SLA timestamps, activity, comments, related parents, reopening, CSV, sorting and pagination | Configurable SLA policy editor, file attachments and durable notifications. |
| Intelligence | Explainable keyword baseline, article references, human review and reasons, timed same-service grouping, deployment investigation | Validated semantic incident clustering, deep model evaluation, representative held-out labels and automated QA execution. |
| Knowledge | Eleven curated public articles, search, workspace-scoped creation and versioned edits, new-ticket checklists derived from current article | Operator-run pgvector/Ollama retrieval is optional. Real-model output has not been measured. Custom team articles stay outside the model index. |
| Engineering integrations | Public GitHub API reader and signed deployment-status ingestion with deduplication | No repository webhook was registered in the user's account. Real events require an operator-configured secret and repository webhook. |
| Reports | Derived ticket counts, graph alternatives, latest review totals, confusion matrix, precision/recall/F1, recurring-service insights, audit and attention views | Long-term trends, versioned metric snapshots and production-scale reporting. |
| Verification | Node tests, database-backed pytest, Playwright lifecycle and axe checks, public read-after-write smoke | Full screen-reader audit, multi-browser/device coverage, disaster recovery drill, load testing and live LLM validation. |
| Delivery | GitHub Actions CI, public release artifacts and documented deployment process | Automated GitHub-to-Sites CD, production observability and backup policy. |

## Design decisions

Use React/TypeScript with esbuild for one portable client. A single same-origin Worker supports the public hosting environment. FastAPI/SQLAlchemy/Alembic support a second edition on PostgreSQL. The pure incident functions are shared. UI state uses React hooks; this application does not use Next.js, Tailwind, shadcn/ui or TanStack Query. The public launch avoids a mandatory model key. Grouping and verification always require an explicit human action.

## Resuming work

Start from the current GitHub main branch. Review README.md for exact setup, inspect the most recent Actions run and open the public demo before changing it. The next infrastructure milestone is provisioning a managed PostgreSQL database and Python host using authorized accounts. For semantic retrieval, provision an operator-controlled model, index the curated articles, run a held-out question set and record real outputs, latency and failures. Keep those results distinct from the deterministic baseline.
