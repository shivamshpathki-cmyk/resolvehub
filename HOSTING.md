# Hosting decision record

Provider terms reviewed December 1, 2026. Eligibility depends on the account, verification and quotas displayed at signup. No provider account, paid upgrade or account-specific allowance should be inferred from this research.

| Provider | Candidate use | Free-plan limitation or operating consequence |
| --- | --- | --- |
| [Render](https://render.com/docs/free) | Run a Python HTTP service with managed TLS. | Free services sleep after 15 minutes of idle time. Free Render Postgres expires after 30 days and has a 1 GB limit. A first visitor may wait for a cold start. |
| [Neon](https://neon.com/pricing) | Managed PostgreSQL for a separate application service. | Free includes 100 CU-hours per project per month and scales idle compute to zero. Keep database URLs in the hosting secret store and reserve headroom for cold starts. |
| [Vercel](https://vercel.com/docs/plans/hobby) | Host a Next.js frontend and compatible HTTP functions. | Hobby is a free tier with resource limits, usually requiring a wait after reaching a limit. Confirm the account's plan and usage eligibility. Application persistence needs a separate durable store. |
| [Railway](https://docs.railway.com/pricing/free-plan) | Container service with linked database. | The initial trial grants $5 or 30 days, whichever runs out first. Switching to Free and redeploying uses the recurring $1 monthly allowance; continuous service may exceed it. |
| [Supabase](https://supabase.com/pricing) | Hosted PostgreSQL with optional managed authentication. | Free database capacity is 500 MB per project. Idle free projects can pause after one week, which matters for infrequent recruiter visits. |
| [Cloudflare Workers](https://developers.cloudflare.com/workers/platform/pricing/) and [D1](https://developers.cloudflare.com/d1/platform/limits/) | Serve HTTP routes in an edge worker with a managed SQL binding when the platform supports it. | Free plans have daily and per-request limits. D1 uses SQLite semantics. A D1 deployment demonstrates durable relational storage and needs separate PostgreSQL validation for a PostgreSQL claim. |

## Recommended route for the preferred Python stack

Use one Render Free service to run the frontend and FastAPI on one origin when the frontend build supports it. Put durable data on Neon Free. This avoids cross-origin session configuration and the expiration of Render's free database. A separately hosted Next.js server is an option if server-side features justify its deployment and authentication complexity. Do not put SQLite on a free service's ephemeral filesystem as the sole durable production store.

A platform-managed edge worker with bound storage offers a separate path for an interactive public demonstration. Describe the backend and database used on each deployment precisely. Cloudflare's retail pricing is informative for a direct Cloudflare account; it does not establish the terms, quotas or audience of any intermediary hosting product.

## Deployment acceptance

Record the actual service and database selected in DEPLOYMENT.md. An accessible HTTPS page alone confirms only frontend delivery. Exercise an authorized ticket mutation, retrieve it from an independent request, restart or redeploy the service and inspect the persisted result. Verify the isolation boundary using a separate visitor session, and test readiness, interactive API docs if offered, and the recruiter flow. Publish the exact URLs and check date only after observing the results.
