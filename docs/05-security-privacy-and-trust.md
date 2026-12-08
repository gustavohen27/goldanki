# 05 — Security, privacy, and trust

## Purpose
Goldanki will handle accounts, payments, seller proceeds, digital files, and personal data. Security is a first-order requirement.

## Accounts and authorization
- Use managed authentication or a reviewed implementation.
- Protect sessions, account recovery, and sensitive changes.
- Rate-limit authentication attempts.
- Require stronger authentication for administrative and financial actions.
- Apply least privilege.
- Buyers access only their orders/downloads; sellers manage only their own products and data.
- Verify authorization server-side on every operation.
- Test cross-account access and privilege escalation.

## Uploads and storage
Use private storage, file-format allowlists, actual content validation, size/quantity limits, server-generated names, malware scanning where feasible, decompression limits, rejection of corrupt files, integrity hashes, quarantine, and temporary download links. Never trust file extension or browser-supplied Content-Type.

## User-generated content
Treat descriptions, names, and metadata as untrusted. Escape by default, sanitize allowed HTML, validate URLs, and consider a Content Security Policy.

## Financial and wallet security
- Never request or store seed phrases or private keys.
- Never expose payment credentials in the frontend.
- Verify payments server-side.
- Authenticate webhooks and prevent replay.
- Use idempotency for payment, ledger, and payout operations.
- Never accept screenshots as technical payment proof.
- Do not release files before required checks.
- Maintain an audit trail for all financial actions.
- Separate test and production.
- Use the selected specialized provider for wallet/payment infrastructure; do not build private-key custody from scratch.
- Treat provider credentials, payout APIs, and webhooks as critical secrets; keep them in server-side secret management and rotate them when needed.
- Automatic payouts must enforce server-side eligibility, verified destination checks, idempotency, limits, monitoring, and exception holds.
- Never place wallet secrets in source code, database rows, logs, or developer workstations.

## Seller payout destinations
Validate address format, network, and compatibility. Record changes and require seller confirmation. A submitted address alone does not prove ownership. Define a safe verification method without requesting secrets. Consider additional review or a cooling-off period after sensitive destination changes.

## Privacy
Define controller/processors, purposes and legal bases, data categories, retention/deletion, data-subject rights, provider sharing, international transfers, and incident response before launch. Never publish real personal data in issues, commits, or screenshots.

## Logs and audit trail
Record product, order, payment, ledger, payout, download, report, suspension, and admin events with reliable timestamps, actor, and resource IDs. Restrict access and retention. Never log secrets or unnecessary personal data. Reconcile financial records with provider and blockchain records.

## Administration and continuity
Protect admin tools with strong authentication. Separate support, moderation, and financial permissions. Record action reasons. Prepare incident procedures for credential leaks, account takeover, file exposure, fraudulent webhooks, wallet compromise, provider outages, quote failures, ledger mismatches, failed payouts, and data loss. Test backup restoration.

## Production readiness
Review authorization, cross-account tests, private uploads/downloads, dependencies, secrets, webhook authentication, idempotency, ledger reconciliation, automatic payout eligibility and limits, destination-change controls, logging, privacy, incident response, provider custody controls, and legal requirements.