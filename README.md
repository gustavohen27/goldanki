# Goldanki

A digital-products marketplace with Bitcoin payments.

**Project status:** planning and feasibility validation. This repository is not a production-ready application.

## Official project language

**English is the official language of the Goldanki project.** Documentation, source-code comments, identifiers, tests, technical discussions recorded in the repository, issues, pull requests, and commit messages should be written in English. The customer-facing website may support Portuguese and other languages through localization. Conversations with the project owner may remain in Portuguese.

## Product vision

Goldanki aims to connect buyers and independent sellers of digital products, initially including e-books, 3D meshes, and similar downloadable files. Catalog prices will use USD as the reference currency. Bitcoin will be the initial payment asset; USDT is intended only as a secondary price reference, not an initial payment method.

## Initial business decisions

| Area | Current decision |
|---|---|
| Business model | Open marketplace |
| Audience | Brazilian and international |
| Initial products | E-books, meshes, and other digital products |
| Reference currency | USD |
| Initial payment asset | Bitcoin |
| Bitcoin networks | Lightning and on-chain are desired; feasibility is pending |
| USDT | Reference only; not accepted initially |
| Platform commission | Percentage-based; rate and calculation base are pending |
| Receiving wallet | A business-owned Goldanki wallet/account, using a qualified provider for the wallet and payment infrastructure; exact legal custody arrangement is pending provider and legal review |
| Intended payment flow | Buyer pays the Goldanki business receiving destination; Goldanki records the gross receipt, retains its percentage commission, and automatically pays the seller's net proceeds after required checks |
| Seller payout | Automatic after server-side payment confirmation, ledger posting, provider/risk checks, and payout-destination validation; exact release timing depends on network and provider |
| Seller onboarding | Open registration, subject to platform controls |
| Verification | Automated checks as a first layer, with moderation and escalation |
| Expansion | Grow the marketplace and seller base |

## Important payment-model clarification

The owner has selected a **business-owned receiving wallet/account**, **automatic seller payouts**, and a **specialized payment/wallet provider** as the preferred direction. This does not yet establish who legally controls the private keys or whether the provider can support the required flow. The intended commercial flow remains intermediary/custodial in nature if Goldanki or its provider receives and controls funds before forwarding sellers' shares. Confirm the contractual custody model and Brazilian regulatory treatment before real payments. Automatic payout means automated only after server-side payment confirmation, accounting, destination checks, and provider/risk controls—not immediately upon a payment notification.

## Documentation

- [Product vision](docs/01-product-vision.md)
- [Architecture and technical decisions](docs/02-architecture-and-technical-decisions.md)
- [Marketplace terms and intermediation policy](docs/03-marketplace-terms-and-intermediation-policy.md)
- [Order and payment lifecycle](docs/04-order-and-payment-lifecycle.md)
- [Security, privacy, and trust](docs/05-security-privacy-and-trust.md)
- [Risks and open questions](docs/06-risks-and-open-questions.md)
- [MVP roadmap](docs/07-mvp-roadmap.md)
- [Beginner-friendly glossary](docs/08-glossary.md)

## Working principles

1. Security and legal feasibility before launch speed.
2. Clear buyer and seller terms.
3. Accurate, auditable payment and seller-balance records.
4. No release of digital products before verified payment and required checks.
5. Low-cost development without relying on unsafe shortcuts.
6. Explain cryptocurrency concepts in plain language to the project owner.

## Important notice

These documents describe preliminary product requirements, not legal, tax, or financial advice. They are not final customer contracts and do not establish that Goldanki is authorized to provide regulated services. Commercial operation depends on technical validation, legal and tax review, security assessment, and operational readiness.

## Repository security

Never commit seed phrases, private keys, wallet files, passwords, access tokens, API secrets, webhook secrets, or real personal data. Use test credentials and fictional data in examples.