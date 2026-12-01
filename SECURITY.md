# Security findings and boundaries

The public demo uses a random session token in an HttpOnly, SameSite=Strict cookie, with Secure enabled on HTTPS. The database stores its hash. Queries bind input parameters. Demo roles are fixed at session creation and enforced by the API. The service checks ticket scope and expected version. A custom mutation header and same-origin check complement cookie controls. Request logs omit request bodies and cookies.

The portable team edition uses provisioned accounts, Argon2 password hashes, a bounded login-attempt counter, and server-enforced employee/engineer/administrator permissions. Administrators can provision team members and inspect account-creation history. Password recovery and identity-provider federation are pending. Secrets are supplied by the operator. Demo visitors cannot create a real administrator. Treat local example credentials and fictional evidence as disposable.

Webhook validation uses the unmodified request body and an HMAC verification primitive. An allowlist restricts accepted events to the configured public repository. Duplicate status IDs are ignored. The optional local retrieval service uses a curated article corpus and validates excerpts. Exact matching still cannot establish relevance.

## Review conducted

API tests covered authorization, cross-workspace ticket isolation, rejected stale writes, invalid length, cross-origin changes, invalid webhook signatures and duplicate delivery. Production npm dependency audit returned zero known findings for the installed runtime packages at the time of the check. That audit excludes dev-only dependencies and Python packages. It is not a penetration test.

## Operational limits

The demo bounds ticket counts, history length, session lifetime and total sessions. It has no dedicated per-client edge rate limiter; configured global quotas can temporarily exhaust public availability. The Worker reads the workspace as a bounded set. Production team data requires database-native pagination, backups, monitoring and tested recovery. Free-form support text may contain sensitive information. Use fictional records in the public site. No attachments or private repository ingestion are enabled. Real team deployments should use HTTPS, managed secrets, tenant isolation review and narrowly scoped database roles.
