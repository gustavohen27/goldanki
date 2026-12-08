# 07 — MVP roadmap

## Project operating status

Goldanki has no CNPJ yet. Business formalization is intentionally deferred until a later stage. This does not block product design, local development, documentation, or simulated end-to-end testing.

Development must not accept real customer funds, custody real crypto-assets, or execute real seller payouts before the required business, legal, provider, tax, and security gates are completed.

## Phase 0 — Planning and feasibility

Deliverables: product documentation, risk register, legal assessment of the business-owned receiving-wallet and intermediary payout flow, specialized-provider due diligence, proof of business receiving and automatic seller payouts in test environments, cost estimates, and preliminary tax/privacy review.

**Exit criteria:** critical blockers are documented and a legally and technically viable payment direction is selected before real-money implementation. This phase may continue in parallel with local software development, but it remains a mandatory gate before real payments.

## Phase 1 — Technical foundation

Deliverables: Next.js/TypeScript app, lint, build, tests, project structure, environment configuration, database design, migrations, authentication, and authorization.

**Exit criteria:** app runs locally and automated checks pass. Use free local tooling wherever practical; do not add paid services merely to begin development.

## Phase 2 — Marketplace without real payments

Deliverables: seller profiles, open registration with controls, products, private uploads, catalog, search, product pages, licenses, administration, reports, and moderation.

**Exit criteria:** test sellers can publish and test buyers can browse without real payments.

## Phase 3 — Orders and simulated payments

Deliverables: orders, test quotes, order state machine, simulated/test-network payment events, immutable accounting-ledger prototype, idempotent event processing, payout simulation, exception handling, receipts, and controlled downloads.

**Exit criteria:** normal and failure scenarios pass automated tests. Simulations must be clearly separated from real payment flows.

## Phase 4 — Approved financial integration

Deliverables: approved provider/operating model, legal and compliance requirements, verified business receiving flow, auditable commission, automated seller payouts with eligibility gates and exception handling, Lightning and/or on-chain testing, monitoring, refund process, and independent security review.

**Exit criteria:** end-to-end demonstration and explicit project-owner approval. Do not enable real payments before this gate.

## Phase 5 — Controlled launch

Deliverables: business formalization, domain, hosting, reviewed customer terms and seller agreement, support, backup/restore, monitoring, quota management, incident plan, and security testing.

**Exit criteria:** launch checklist completed and ongoing responsibilities assigned.

## Outside the MVP

USDT payments, BTC/USDT conversion, physical goods, affiliates, subscriptions, native mobile apps, and advanced marketing.

## Budget principle

Before choosing a paid service, compare free/low-cost alternatives, quotas, costs at low and growing volume, provider dependency, and migration options. Never compromise security or legal obligations to remain on a free plan.
