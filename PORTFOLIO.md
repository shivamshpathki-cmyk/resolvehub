# Portfolio copy

## Project description

ResolveHub lets support engineers link recurring incidents, check recent deployments and document how they verified a fix. The public workspace includes fictional reports that anyone can investigate. The source includes a React/TypeScript client, a deployed Worker/D1 edition and a portable FastAPI/PostgreSQL edition.

## Resume bullets

- Built an interactive IT incident workspace using React and TypeScript with report creation, search, filtering, assignment, activity history and CSV export.
- Implemented server-enforced resolution checks, evidence notes and reopening behavior, with authorization and stale-update protection tested at the API boundary.
- Developed an explainable rule-based triage baseline and a labeled evaluation fixture; exposed article references, rejection reasons and per-class evaluation data.
- Added PostgreSQL migrations and GitHub Actions checks for database-backed ticket workflows, browser interactions and accessibility rules.

| Target | Emphasize |
| --- | --- |
| Full-stack engineer | Bullet 1, then trace one status update across React, HTTP and storage. |
| Software engineer | Bullet 2 and the domain rules shared between runnable editions. |
| Backend engineer | Bullet 4, transaction boundaries, session scope and stale-write handling. |
| AI application engineer | Bullet 3, abstention, exact-source validation and the limits of the small dataset. |
| QA engineer | Bullet 2, Playwright lifecycle coverage and the accessibility regression example. |
| DevOps engineer | CI with PostgreSQL service containers, reproducible builds, readiness and public smoke checks. |
| IT automation engineer | Repeatable triage, related-service reports, checklists and release evidence. |

## LinkedIn announcement draft

What should a support engineer check before closing a ticket? That question shaped how I built ResolveHub.

In the public demo, you can investigate a keyboard-accessibility regression, review the evidence behind a troubleshooting suggestion and try to close the ticket before verification. The server enforces the checks, and reopening the incident starts a fresh verification cycle. You can also explore related VPN reports and compare service incidents with deployment timing.

The public demo uses fictional data and a transparent rule-based assistant. The repository includes the API, tests, PostgreSQL edition and design trade-offs. [Try ResolveHub](https://resolvehub-incident-desk.shivamshpathki.chatgpt.site/demo) · [Explore the code](https://github.com/shivamshpathki-cmyk/resolvehub)

## GitHub metadata

Description: Incident intelligence and QA verification workspace with an isolated demo workspace, explainable triage and a portable PostgreSQL backend.

Suggested topics: incident-management, fastapi, postgresql, react, typescript, accessibility, playwright, github-actions, quality-assurance.
