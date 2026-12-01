# ResolveHub

[![ResolveHub quality checks](https://github.com/shivamshpathki-cmyk/resolvehub/actions/workflows/ci.yml/badge.svg)](https://github.com/shivamshpathki-cmyk/resolvehub/actions/workflows/ci.yml)

**From reporting problems to preventing them.** ResolveHub is an AI-assisted personal engineering project that brings a support report, investigation evidence, release history and QA sign-off into one workflow.

[Recruiter demo](https://resolvehub-incident-desk.shivamshpathki.chatgpt.site/demo) · [Public site](https://resolvehub-incident-desk.shivamshpathki.chatgpt.site) · [Swagger](https://resolvehub-incident-desk.shivamshpathki.chatgpt.site/docs) · [Database readiness](https://resolvehub-incident-desk.shivamshpathki.chatgpt.site/api/ready)

![ResolveHub incident dashboard with seven fictional reports and service activity](docs/screenshots/resolvehub-overview.jpg)

## A five-minute recruiter walkthrough

1. Open **Incidents** and select **VPN disconnects after client update**. Inspect the matched keyword, article, priority and related reports. Link a child report to a parent. The individual tickets keep their own histories.
2. Open **Deployments** and compare the fictional Checkout API release with the HTTP 500 incident. Shared service and a short time interval give the engineer a lead. Use **Refresh GitHub activity** to inspect actual public repository records separately.
3. Open **QA verification**, select the keyboard-focus ticket and attempt resolution. Record the two manual results and evidence. Enter a resolution summary, resolve the ticket, then reopen it to see the checks reset.
4. Open the unexpected-banner ticket. Request manual investigation or reject the guidance with a reason. Inspect **Evaluation** to see the workspace review count alongside the offline fixture results.
5. Open **Prevention** and **Reports** to see which services recur and how verification affects metrics. Use the footer to start a fresh employee demo and inspect its narrower permissions.

The public demo uses isolated 24-hour sessions, fictional records and a clearly labeled deterministic assistant. Visitors never need to provide personal information or a model key.

## Run the project

With Node 24, run `npm ci`, then `npm run build` and `npm run dev`. Open `http://localhost:5173/demo`. Local development uses a SQLite file. For the FastAPI/PostgreSQL edition, use the Compose instructions in [DEPLOYMENT.md](DEPLOYMENT.md).

| Edition | Web and API | Storage | Access |
| --- | --- | --- | --- |
| Public recruiter deployment | React/TypeScript, JavaScript Worker, same-origin REST | D1 | Isolated employee or engineer demo |
| Portable team deployment | Same React client, FastAPI/Pydantic, shared decision functions | PostgreSQL, SQLAlchemy, Alembic | Demo sessions and provisioned employee, engineer and administrator accounts |
| Local frontend development | Same compiled Worker with Node HTTP adapter | SQLite | Demo sessions |

## Project material

- [Architecture and diagrams](ARCHITECTURE.md) · [API contract](API_DOCUMENTATION.md) · [Deployment](DEPLOYMENT.md)
- [Beginner learning guide](LEARNING.md) · [50 interview questions](INTERVIEW_GUIDE.md) · [Portfolio and resume copy](PORTFOLIO.md)
- [Tests](TESTING.md) · [Accessibility](ACCESSIBILITY.md) · [Security](SECURITY.md) · [Assistant evaluation](AI_EVALUATION.md)
- [Competitive research](COMPETITIVE_ANALYSIS.md) · [Hiring research](MARKET_RESEARCH.md) · [Hosting comparison](HOSTING.md) · [Milestones and limitations](PROJECT_STATUS.md)
