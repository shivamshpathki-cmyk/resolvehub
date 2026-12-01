# API contract

The public Worker exposes its route index at /openapi.json and the read-only Swagger viewer at /docs. The portable FastAPI server generates typed request schemas automatically. Browser demo mutations use JSON, the session cookie and X-ResolveHub: 1. Origins must match when supplied.

| Method and route | Purpose | Availability |
| --- | --- | --- |
| POST /api/demo | Create a seeded 24-hour session or reuse the active one. Optional role is employee or engineer. | Both |
| GET /api/workspace | Authorized tickets, per-ticket version, articles, evaluation and deployment context | Both |
| POST /api/tickets | Create a report with title (4–120 characters) and description (8–1400) | Both |
| POST /api/tickets/{id} | Apply action with current version. Actions include status, assign, review, group, check, comment, confirm and reopen. | Both |
| POST /api/articles | Create or revise a workspace article with version, title, category and steps | Both, engineer or team admin |
| POST /api/logout | Revoke the session | Both |
| GET /api/health, /api/ready | Process and storage status | Both |
| GET /api/github/activity | Read public commits, PRs, releases and workflow runs | Worker, engineer |
| POST /api/github | Receive signed deployment_status deliveries from one configured public repository | Worker, disabled until configured |
| POST /api/login | Authenticate a provisioned team account | Portable |
| GET or POST /api/admin/accounts | Read membership/audit or create an account | Portable, administrator |
| POST /api/knowledge/ask | Retrieve a grounded excerpt or return manual investigation | Portable, configured local model and team account |

Example check payload: `{"action":"check","version":2,"index":0,"value":"Pass","note":"Tab reached the submit button in Firefox."}`. The server increments the version only after a successful write. An unknown or inaccessible ticket is 404. An expired session is 401. Forbidden actions return 403. A stale version returns 409. A failed transition or invalid evidence returns 422. The frontend retains the user's feedback and reloads current data on conflict.
