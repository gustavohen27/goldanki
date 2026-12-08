# 02 — Architecture and technical decisions

## Status
Preliminary proposal. Confirm the stack after reviewing compatibility, free-tier limits, cost, security, and payment feasibility.

## Candidate stack
| Layer | Candidate | Responsibility |
|---|---|---|
| Web app | Next.js + TypeScript | UI and application routes |
| Styling | Tailwind CSS | UI components |
| Database | PostgreSQL, potentially Supabase | Users, products, orders, ledger, events |
| Authentication | Managed auth service | Identity and sessions |
| File storage | Private object storage | Product files and images |
| Hosting | Suitable free/low-cost tier | Application hosting |
| Version control | GitHub | Code and documentation |
| Payment infrastructure | Not selected | Bitcoin receipt and seller payouts |
| Quote feed | Provider to be selected | BTC/USD |

Free tiers have quotas and may not suit commercial workloads. Record limits, overage costs, data region, backups, and migration paths.

## Core principles
- Separate UI, business rules, database, and integrations.
- The browser never decides whether a payment occurred.
- Keep secrets server-side.
- External integrations need timeouts, error handling, authentication, idempotency, and safe logs.
- Store BTC amounts as integer satoshis; avoid floating-point calculations.
- Persist the quote and pricing inputs used for each order.
- Model order, payment, ledger, and payout states explicitly.
- Verify download authorization server-side on every request.
- Use versioned database migrations and least privilege.

## Preliminary data entities
users; seller_profiles; seller_payout_destinations; products; product_files; licenses; orders; payment_attempts; payment_events; ledger_accounts; ledger_entries; seller_payouts; downloads; reports; support_cases; audit_events.

Never store seed phrases or private keys in application tables.

## Critical decision: Goldanki-controlled wallet
Intended flow:
1. Buyer pays a receiving wallet controlled by Goldanki or its contracted provider.
2. Payment is independently verified and gross receipt recorded.
3. Commission is calculated and recorded.
4. Seller net proceeds are recorded as a payable.
5. A payout is sent to the seller's verified destination.
6. Payout and order records are reconciled.

This is a custodial/intermediary-style model because Goldanki controls funds before forwarding the seller's share. It replaces the earlier non-custodial assumption.

A custom application service may coordinate orders, payment events, accounting, and payout instructions. That does **not** mean Goldanki should build private-key custody and wallet security from scratch. First assess qualified providers that can legally and contractually support the required receipt and payout flow. If no suitable provider exists, the project may require a much larger regulated and security-intensive operation.

Required application components may include payment orchestration, authenticated event ingestion, an append-only accounting ledger, reconciliation, commission calculation, payout queue/state machine, verified payout destinations, administrative approvals, audit trail, and refund/exception workflows.

### Lightning and on-chain are different
A Lightning invoice generally identifies one recipient and amount. Paying Goldanki first does not automatically split funds to the seller; seller payout is normally a separate operation unless a selected provider explicitly supports the required settlement model. On-chain transactions can contain multiple outputs, but that alone does not create a secure custody, accounting, and payout system. Wallet construction, signing, fees, UTXOs, confirmation policy, and recovery still require design.

## Brazil regulatory gate
The proposed flow may fall within regulated virtual-asset services in Brazil depending on the exact facts. Banco Central do Brasil Resolutions 519, 520, and 521 establish a framework for virtual-asset service providers, including intermediary and custodian modalities, effective February 2, 2026. This document does not determine Goldanki's legal classification. Obtain a written assessment from qualified Brazilian counsel before selecting the wallet model or accepting real funds.

Official references:
- [Banco Central — regulatory framework overview](https://www.bcb.gov.br/en/pressdetail/2639/nota)
- [Resolution BCB No. 520/2025](https://bcb.gov.br/estabilidadefinanceira/exibenormativo?numero=520&tipo=Resolu%C3%A7%C3%A3o+BCB)

## Quote handling
USD is the commercial reference; BTC is the initial payment asset; USDT is reference-only. Persist provider, BTC/USD rate, timestamp, validity, and rounding rule. Never silently recalculate an expired order.

## Operational security
Separate development, test, and production. Use fictional development data. Keep credentials out of Git. Test backup restoration. Never log tokens, private keys, or payment secrets.

## Open decisions
Regulatory structure, payment/custody provider, Lightning and on-chain payout mechanics, commission, confirmation policy, quote provider, final stack, costs, and target jurisdictions.