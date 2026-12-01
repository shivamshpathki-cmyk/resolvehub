# Learn ResolveHub by following a ticket

## Start with an observation

Open the demo workspace. The queue contains seven fictional reports. Create an eighth, reload, and inspect the queue again. Open a separate private window. Each session's database rows have a different owner key. The browser keeps the session identifier in a cookie and the durable report lives on the server. This is a practical explanation of frontend state versus persistence.

## From form to record

1. In frontend/app.tsx, find the report dialog. React state controls whether it is visible. A native dialog helps keep keyboard focus inside it while open.
2. The submit handler collects title and description and sends POST /api/tickets. Open the browser's Network panel, submit a fictional ticket, and inspect its method, status and response body.
3. Read backend/api.mjs. Find the same path. The handler validates length, checks session scope and calls ticket() in backend/domain.mjs. Try submitting a very short title in the UI. The server also validates API requests because callers can use other clients.
4. Locate the parameterized INSERT. Parameters send user data separately from SQL syntax. The key combines scope and incident ID so different demo visitors can see the same fictional ID without sharing writes.
5. The client fetches the workspace again. Inspect how the overview counts open reports from those records. Compare this approach with optimistic UI, which paints a provisional update before server confirmation and requires recovery on failure.

**Exercise:** Change the creation limit in a local checkout, add a test for the new boundary and explain whether your change affects existing tickets.

## Diagnose like a support engineer

Open the keyboard regression. Try resolving it before entering evidence. Find the failed network request, read its message and locate the guard in mutate(). A visible status change alone cannot prove a fix. The two checks represent different observations: a person can complete the workflow and focus returns to a meaningful place afterward. Write evidence specific enough for another tester to repeat the check.

A failed result keeps the report available for investigation. A reopened ticket keeps its previous history but clears active checks. That prevents yesterday's evidence from signing off on a new regression. Try a second complete cycle and compare the timeline entries.

## Relational databases and concurrency

A session can own many tickets. A foreign key ensures a ticket refers to a real workspace. An index on the workspace key helps locate its rows. A join lets an operator combine related data, for example:

```sql
SELECT s.role, count(t.id) AS tickets
FROM sessions AS s
LEFT JOIN tickets AS t ON t.sid = s.id
GROUP BY s.role;
```

LEFT JOIN includes an empty workspace. In a normalized design each independent fact gets one owner. ResolveHub stores checks and events in a ticket document because the demo reads and updates them together. This makes a single incident easy to load and cross-ticket reporting harder. A larger deployment could move events to a table with ticket_id and timestamp indexes.

A transaction commits a set of changes or rolls them back. Seed inserts belong together so a visitor can't receive a partly initialized demo. A version number protects follow-up edits: two tabs can both read version 4, but after one update succeeds the second must refresh. The portable service also serializes team writes with a workspace row lock. That's straightforward for a small demo and a potential bottleneck for a busy team.

**Exercise:** Open the same ticket in two tabs. Assign it in one and submit an older edit in the other. Explain HTTP 409 and how you'd preserve unsaved text in a larger editor.

## Evidence and AI

Find analyze() and follow the word “keyboard.” A regular expression identifies the relevant article, the UI displays the matched text, and a human records a decision. Unsupported descriptions yield manual investigation. Review acceptance is a user action; accuracy uses an independently supplied label. The twelve cases demonstrate measurement mechanics. They are too few to predict workplace performance.

In the optional local-model path, an embedding is a numeric representation of text. Two phrases may have similar vectors even if the words differ. Cosine similarity compares direction; pgvector's cosine distance sorts closer passages first. Search retrieves candidates, then the model chooses an excerpt. The server checks that the excerpt exists in the referenced passage. Similarity, grounding and factual applicability each require a separate test.

**Exercise:** Add three paraphrases that omit “VPN.” Write expected category and article before running the evaluator. Report errors as well as successes. Never tune and report final performance on the same small examples.

## Release engineering and operations

Git records source revisions. A build converts TypeScript and React into browser JavaScript. Docker packages a repeatable runtime. Compose wires the app to a database. A migration changes schema with a recorded revision. CI starts from a clean checkout, installs dependencies and checks behavior. CD additionally releases an approved build into a running environment.

Trace a 503: check /api/health, then /api/ready, then service logs and deployment timestamps. A matching deployment time is a clue. To support a causal claim, reproduce the issue under controlled conditions, assess other changes, verify a fix, and record observations. Compare the signed webhook test with the simulated entries.

**Exercise:** Run the test suite, deliberately change a mandatory-check condition in a local branch, and identify the regression test that fails. Restore the original behavior before publishing.

## Interview rehearsal

Choose one ticket and draw the browser, API, decision function and database. Explain the authorization boundary, one failure you observed and how the test catches it. Run the five-minute walkthrough in README.md. Use INTERVIEW_GUIDE.md to rehearse follow-ups about scale, accessibility and evidence quality.
