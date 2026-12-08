# 01 — Product vision

## Summary
Goldanki aims to be an international marketplace for digital products, initially e-books, 3D meshes, and similar downloadable files. Catalog prices use USD as the reference currency. Bitcoin is the initial intended payment asset; USDT is reference-only and is not an initial payment method.

Buyers browse products and pay. Sellers register, publish products, provide payout details, and track sales. Goldanki operates the marketplace, coordinates checkout, payment verification, accounting, seller payouts, digital delivery, support, reporting, and moderation.

## Intended payment model
The project owner clarified that the buyer should pay a wallet controlled by Goldanki; Goldanki should retain its commission and forward the seller's net proceeds. This is a custodial/intermediary-style model, not a direct-to-seller non-custodial model. Its legal classification and authorization requirements in Brazil must be reviewed before real payments.

## MVP scope
- Buyer and seller registration, authentication, and profiles.
- Product creation, editing, publishing, removal, categories, search, and filters.
- Product pages with descriptions, USD price, seller, file details, and license.
- BTC/USD quote with source, timestamp, and validity.
- Bitcoin checkout after legal and technical approval.
- Order and payment event records.
- Auditable accounting ledger for gross receipts, commission, seller payable, payouts, and refunds.
- Seller payout workflow and sales history.
- Private digital delivery after verified payment and required checks.
- Administration, reports, suspension, moderation, and support.

## Not in the first release
USDT payments, automatic BTC/USDT conversion, physical goods, native mobile apps, affiliates, subscriptions, advanced advertising, or customer-facing stored-value balances unless separately assessed.

## User experience
Show USD price and estimated BTC equivalent; quote source, timestamp, and expiry; network, commission, known fees, and total before payment. Explain Lightning and on-chain in plain language. Distinguish payment detected, payment confirmed, seller proceeds recorded, payout sent, and order completed. Never treat a button click, screenshot, or buyer statement as payment proof. Display product format, size, compatibility, contents, and license before purchase.

## Pending commercial decisions
Commission rate, calculation base, whether it is added to buyer price or deducted from seller proceeds, network/provider fee allocation, minimum order amount, and seller payout timing.

## Production blockers
1. Legal assessment of the Goldanki-controlled wallet and seller payout model.
2. Suitable payment/custody provider or approved operating structure.
3. Proven Lightning and on-chain receipt, accounting, and payout flows.
4. Rules for confirmations, expiry, partial/overpayments, late payments, and refunds.
5. Consumer, tax, privacy, AML/CFT, sanctions, and intellectual-property review.
6. Security controls for accounts, wallet operations, and digital files.