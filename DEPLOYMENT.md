# Deployment and operations

## Public deployment

The public site serves the landing page, recruiter dashboard, JavaScript API and D1 database under one HTTPS origin. The hosting manifest declares the DB binding and the Drizzle migration describes the database schema. A saved build includes the compiled Worker, bundled React client and migrations. Never commit deployment credentials. Use the hosting platform's environment-secret interface for optional webhook configuration.

Open the demo, create a fictional report, reload, find the same ticket, then open the demo independently in a private window and confirm it is absent. Inspect /api/ready and /openapi.json. The health route only verifies the request handler responds. A readiness probe also reads the sessions table.

## FastAPI and PostgreSQL on a development computer

1. Install Docker with Compose. Copy .env.example to .env. Set POSTGRES_PASSWORD to a long random URL-safe development password.
2. Run `docker compose up --build -d` from the repository root. Compose starts a PostgreSQL 17 database, waits for readiness, runs Alembic and starts Uvicorn.
3. Open `http://localhost:8000/demo` for the recruiter workflow and `http://localhost:8000/docs` for the generated FastAPI contract.
4. To provision an administrator, run `docker compose exec app python -m backend.accounts teamadmin`. The password prompt hides input. Visit `http://localhost:8000/login` and create employee or engineer accounts. Normal account tickets persist independently of demo resets.
5. Use `docker compose logs app db` to investigate migrations or connectivity. `docker compose stop` preserves the named volume. Keep backups before changing schema or removing volumes.

Alternatively create a Python 3.12 environment, install requirements.txt, build the frontend with Node 24 and set DATABASE_URL to an authorized postgresql+psycopg connection string. Apply `alembic upgrade head` and launch `uvicorn backend.main:app`. The portable API invokes the shared pure Node decision functions without a shell. Both runtimes must be installed. The subprocess approach trades latency for consistent business rules.

## Managed hosting

A Docker-compatible Python host and a separately authorized PostgreSQL account can run the portable edition. Supply DATABASE_URL as a service secret, enforce TLS, point the service port at 8000, configure /api/ready and run migrations once per deployment. Review the provider's current plans and retention rules in HOSTING.md before provisioning. The public Worker result does not establish that a managed PostgreSQL account has been provisioned. No optional paid services were activated during this build.

## Optional local-model retrieval

Use an operator-controlled Ollama service and a PostgreSQL installation with the pgvector extension available. The default postgres:17 development image does not bundle pgvector. Configure OLLAMA_URL server-side, install the embedding and chat models named in backend/rag.py, and run `python -m backend.rag` from the app environment. The indexer uses the public knowledge catalog and expects 768-dimensional embeddings. Rerun indexing after changing the model or articles. Enable the extension with an appropriately privileged migration account before restricting runtime privileges. The team-only Knowledge Base view then offers a question form. No model endpoint is provisioned in the public recruiter demo.

## GitHub evidence

The public Worker reads recent commits, PRs, releases and workflow runs on request from the named public repository. Empty upstream lists are valid results. For push delivery, set GITHUB_WEBHOOK_SECRET, GITHUB_REPOSITORY and GITHUB_SERVICE on the Worker. In that repository's webhook settings, choose the HTTPS /api/github route, application/json, the matching secret and deployment status events. The receiver verifies HMAC over the original bytes and ignores repeated status IDs. Real webhook registration requires repository webhook administration. Webhook ingestion is implemented on the Worker. The portable API does not expose a webhook listener.

## Rollback

Keep the last known-good commit and migration history. Deploy a previous compatible Worker version through the host's version history. For the portable service, deploy the previous application image only after checking schema compatibility. Treat database recovery as a separate operation and restore into a fresh database first.
