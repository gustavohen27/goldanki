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
| Intended payment flow | Buyer pays a Goldanki-controlled receiving wallet; Goldanki accounts for the commission and forwards the seller's net amount |
| Seller payout | Intended to be prompt; exact release conditions and timing are pending |
| Seller onboarding | Open registration, subject to platform controls |
| Verification | Automated checks as a first layer, with moderation and escalation |
| Expansion | Grow the marketplace and seller base |

## Important payment-model clarification

The intended flow described above is **custodial or intermediary in nature**, because Goldanki would receive and control funds before forwarding the seller's share. This replaces the earlier non-custodial assumption. It creates additional technical, security, accounting, operational, and potentially regulatory obligations. Do not enable real payments until the model has been reviewed by qualified Brazilian counsel and its regulatory requirements have been established.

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