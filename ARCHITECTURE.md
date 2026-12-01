# System architecture

A browser holds an opaque session cookie. For a mutation it sends the ticket ID, expected version and desired action. The backend identifies the actor, selects authorized records, evaluates the change and persists the ticket and its history together.

```mermaid
flowchart TD
  Browser[React client] --> Worker[Public Worker]
  Browser --> API[Portable FastAPI]
  Worker --> Rules[Shared incident rules]
  API --> Rules
  Worker --> D1[(D1)]
  API --> PG[(PostgreSQL)]
  API --> Local[Optional local model]
  Worker --> GitHub[Public repository API]
```

## Data model

```mermaid
erDiagram
    ACCOUNTS o|--o{ SESSIONS : authenticates
    SESSIONS ||--o{ TICKETS : scopes
    SESSIONS ||--o{ ARTICLES : customizes
    ACCOUNTS ||--o{ ADMIN_AUDIT : initiates
```

The account and administration tables exist in the portable edition. The actor label in the audit record is an application-level association. A reserved workspace owns team tickets independently of individual login sessions. A demo session owns its own ticket rows. Expiration cleanup and logout can cascade to a demo's tickets. Deleting a login session leaves the team workspace intact. The Worker also stores signed deployment events keyed by upstream status ID.

Each ticket has a relational key, workspace key and version. A JSON document holds the report, latest recommendation review, checklist and append-only application history. This aggregate is convenient for atomic writes and modest demo sizes. Separate tables for reviews, steps and audit events would enable indexed reporting, stronger database constraints and independent retention at larger scale. The current history is editable by a database operator.

## Incident lifecycle

```mermaid
stateDiagram-v2
  [*] --> Open
  Open --> InProgress
  Open --> UnderReview
  UnderReview --> InProgress
  UnderReview --> Waiting
  InProgress --> Waiting
  Waiting --> InProgress
  InProgress --> Verification
  Verification --> InProgress
  Verification --> Resolved: all evidence passes
  Resolved --> Closed
  Resolved --> Reopened
  Closed --> Reopened
  Reopened --> InProgress
```

## Evidence retrieval

```mermaid
flowchart TD
  Q[Report or question] --> Mode{Runtime}
  Mode -->|Public| Match[Keyword match]
  Match --> Article[Article and suggested checks]
  Mode -->|Configured team| Vector[Local embedding]
  Vector --> Search[pgvector nearest passages]
  Search --> Model[Local model selects excerpt]
  Model --> Validate{Exact source match?}
  Validate -->|Yes| Review[Human review]
  Validate -->|No| Manual[Manual investigation]
  Article --> Review
```

The public assistant operates without embeddings or model calls. The optional portable retrieval endpoint uses only curated public articles. It validates the source ID and a verbatim excerpt before returning an answer. A grounded passage may still be irrelevant to the actual incident.

## Delivery

```mermaid
flowchart TD
  Commit[GitHub commit] --> CI[Build and tests]
  CI --> PG[PostgreSQL integration]
  CI --> Browser[Browser and axe checks]
  PG --> Gate[Review results]
  Browser --> Gate
  Gate --> Publish[Authorized deployment]
  Publish --> Smoke[Live readiness and ticket smoke test]
```

The hosted Site has a separate deployment operation. GitHub checks validate the public repository. Automatic GitHub-to-Sites deployment is not configured.
