# Explain ResolveHub in an interview

## Thirty seconds

ResolveHub connects help desk reports with engineering investigation and QA sign-off. In the public demo, you can group related VPN reports, compare an API error with a fictional deployment, and see why the server blocks resolution until the required checks have evidence. I used AI assistance to build the project and use the repository tests to explain which behaviors were verified.

## Two minutes

Start with a keyboard user who cannot leave a filter panel. Show the incident, its timeline and the article that matched “keyboard.” Explain why that match suggests a test but doesn't establish the cause. Reject or edit the recommendation if its assumption doesn't fit. Demonstrate the server rejecting a premature resolution. Record two concrete observations, resolve the report and then reopen it. Old evidence remains in history and active checks reset. Finish by contrasting the measured offline rule results, the user's review decision and the observed fix. Name the actual deployment you are showing: the public demo stores sessions and tickets in D1, while the portable FastAPI service is tested separately on PostgreSQL.

## Five-minute demonstration

Use the five numbered scenarios in README.md. For a technical interviewer, open /docs and the lifecycle test after demonstrating the QA gate. For a recruiter, spend the time on the accessibility incident and the visible result of reopening it. Show an actual commit or CI run if asked about your engineering process.

## Questions and answers

| # | Question | Answer |
| ---: | --- | --- |
| 1 | What user problem did you choose? | Support can close an incident after a plausible fix without showing that the original workflow works. ResolveHub attaches verification and evidence to the transition. |
| 2 | What does an employee see? | Own reports, their history and the knowledge catalog. Engineer actions and cross-user reports are checked by the server. |
| 3 | How can a recruiter try destructive-looking actions safely? | Each visitor receives a bounded, expiring demo workspace. A demo session's token resolves to its own database rows. |
| 4 | What is a React component here? | The incident table takes report data and produces rows and buttons. Updating state causes React to render the new view. |
| 5 | What is a hook used for? | useState holds the active ticket and filter. useEffect loads the workspace and synchronizes native dialog state. |
| 6 | Why use TypeScript? | It checks component props, event handlers and browser APIs at build time. Loosely typed API payloads are an area to strengthen. |
| 7 | What does a browser send when a report is created? | A same-origin JSON POST with the title, description, session cookie and the expected mutation header. |
| 8 | Why does ticket creation return 201? | The server created a new resource and returns its ID, which the interface uses to open the detail view. |
| 9 | When should a client handle 409? | An update supplied an older ticket version. Refresh the record before applying another decision. |
| 10 | When does the server return 422? | A field, state transition or verification result violates a rule. Users can correct the input without signing in again. |
| 11 | What does the readiness endpoint test? | That a database query against the expected sessions table succeeds. It can fail even while the process answers health probes. |
| 12 | Why keep decision rules outside a React handler? | A caller could send the same request without the UI. Both backend editions enforce the verification rules before storing a change. |
| 13 | How do the two runtimes avoid drifting on check logic? | The Worker imports the JavaScript domain module. FastAPI sends validated data to a local Node process that runs those same pure functions. |
| 14 | What's the cost of that reuse? | Starting a process adds latency and operational dependencies. A long-lived internal worker or one primary runtime would be a next design to benchmark. |
| 15 | What does an index help with here? | The database can look up a workspace's tickets by sid without scanning every other workspace's rows. |
| 16 | What protects the session-to-ticket relationship? | A foreign key limits each ticket to an existing workspace, and cascade deletion cleans up expired demo data. |
| 17 | What does a database transaction protect? | A visitor should see a complete seed dataset. The session insert and ticket inserts commit together. |
| 18 | How does the portable edition store long timestamps? | PostgreSQL uses bigint for epoch milliseconds. A regular 32-bit integer would overflow. |
| 19 | Why is the team workspace separate from login sessions? | A logged-in employee can sign out without deleting the team's operational tickets. |
| 20 | What would you normalize first at greater scale? | Ticket activity and verification results. Independent rows support indexing by actor or time, reporting and stricter retention policies. |
| 21 | How do authentication and authorization differ? | Authentication resolves the cookie to an account or demo session. Authorization decides whether that subject can see the ticket or perform the action. |
| 22 | How are passwords handled? | The portable server uses a maintained password hashing library with Argon2. Public demo visitors have no password to submit. |
| 23 | Why hash a random session token? | A database read alone doesn't disclose the cookie value a browser must present. Expiry and revocation remain necessary. |
| 24 | What prevents an employee from approving their own QA check? | The mutation handler checks the actor's role before applying an engineer-only action. The integration tests call that path directly. |
| 25 | How do prepared statements help? | Values travel as bound parameters, separately from database commands. The application decides the statement structure. |
| 26 | How do you handle cross-origin mutations? | The server checks the browser origin where provided, requires a custom header and uses SameSite cookies. |
| 27 | Why check the webhook signature before decoding the event? | The signature covers the exact delivered bytes. Re-encoding parsed JSON can change the input to HMAC. |
| 28 | What happens when GitHub retries a delivery? | Its deployment status ID is unique in the release table. A repeat insert is ignored. |
| 29 | Why is the repository also allowlisted? | A valid signature verifies possession of the shared secret. The payload must also match the intended public repository before it is displayed. |
| 30 | How do you avoid claiming a deployment caused an error? | Filter for the same service and a defined post-release interval, show the associated reports, and label the relationship as an investigation lead. |
| 31 | What does the fallback assistant do? | It matches a transparent keyword rule, returns an article and suggested checks, and displays the matched evidence. |
| 32 | What happens without matching evidence? | The fallback returns an unclassified case with manual investigation and generic verification steps. |
| 33 | What is an embedding? | A model represents text as numbers. A retrieval system can compare those representations when wording differs. |
| 34 | How does cosine distance help? | Sorting by vector direction retrieves semantically similar passages. A close distance still requires a relevance judgment. |
| 35 | Where does RAG run? | In the opt-in portable service. The server queries pgvector, passes retrieved public articles to a local model and verifies the returned excerpt. |
| 36 | What does grounding actually verify? | The proposed excerpt occurs in the claimed source. It does not establish that the source solves the incident. |
| 37 | How does the application reduce prompt-injection risk? | Only a fixed public catalog enters retrieval; input is treated as data, output must cite a retrieved passage, and the model cannot perform ticket mutations. |
| 38 | How would you evaluate the classifier? | Freeze labeled cases, apply the rules, and count correct predictions. Inspect per-class results and add held-out paraphrases before drawing broad conclusions. |
| 39 | Explain precision and recall for accessibility reports. | Precision is correct accessibility predictions over all accessibility predictions. Recall is correctly identified accessibility reports over all labeled accessibility reports. |
| 40 | Why report F1? | Its harmonic mean penalizes a classifier that finds very few real cases or produces many wrong positives. Read class counts beside it. |
| 41 | Why separate acceptance from accuracy? | A reviewer can accept a useful troubleshooting step even when the category is wrong. Accuracy compares against labels. |
| 42 | How does the QA gate work? | Every mandatory check must pass with a note. Resolving also records a resolution summary, time and actor. |
| 43 | Why clear checks on reopen? | The old test results describe a prior fix. Preserving history while requiring fresh checks avoids reusing stale evidence. |
| 44 | What did the browser test cover? | It created a keyboard incident, checked the dialog, attempted early resolution, supplied evidence, resolved the report, rejected a recommendation and inspected mobile layout. |
| 45 | What does passing axe prove? | The selected rules found no reported violations in the tested states. A human should still assess reading order, announcements and the usability of the entire task. |
| 46 | How do Docker and Compose differ? | The Dockerfile builds a runnable app image. Compose specifies the app, database, health dependency, port and durable volume together. |
| 47 | How would you investigate an unavailable dashboard? | Check health and readiness separately. Then inspect migration state, HTTP status, request ID and service logs before changing the UI. |
| 48 | Describe an obstacle you actually encountered. | The local PostgreSQL helper could not open a Unix socket. The project exercised real PostgreSQL through a GitHub Actions service container and inspected that step's outcome. |
| 49 | How would you scale reporting? | Move events into indexed rows, apply authorization and pagination in database queries, and precompute heavily used metrics with an explicit freshness target. |
| 50 | What trade-off would you explain to a hiring manager? | The public host enabled an accessible live demo with D1. A separate tested PostgreSQL edition demonstrates the requested backend while making the hosting distinction visible. |
