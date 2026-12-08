# 01 — Product vision

## Summary
Goldanki aims to be an international marketplace for digital products, initially e-books, 3D meshes, and similar downloadable files. Catalog prices use USD as the reference currency. Bitcoin is the initial intended payment asset; USDT is reference-only and is not an initial payment method.

Buyers browse products and pay. Sellers register, publish products, provide payout details, and track sales. Goldanki operates the marketplace, coordinates checkout, payment verification, accounting, seller payouts, digital delivery, support, reporting, and moderation.

## Intended payment model
The project owner selected a business-owned Goldanki receiving wallet/account, a specialized provider for wallet/payment infrastructure, and automatic seller payouts. The intended flow is for the buyer to pay the Goldanki business receiving destination; Goldanki records the gross receipt, retains its percentage commission, and forwards the seller's net proceeds automatically after required payment confirmation, ledger, destination, provider, and risk checks. This is intermediary/custodial in nature if Goldanki or its provider controls funds before forwarding them. The exact legal custody arrangement and authorization requirements in Brazil must be reviewed before real payments.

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
Commission rate, calculation base, whether it is added to buyer price or deducted from seller proceeds, network/provider fee allocation, minimum order amount, provider selection, custody/key-control arrangement, payout destination verification, and payout release policy. Seller payouts are intended to be automated after required checks.

## Production blockers
1. Legal assessment of the business-owned receiving wallet and intermediary payout model.
2. A provider that supports the required business receiving account, Bitcoin payment methods, and automated seller payouts under suitable commercial and legal terms.
3. Proven Lightning and/or on-chain receipt, accounting, and automated payout flows.
4. Rules for confirmations, expiry, partial/overpayments, late payments, and refunds.
5. Consumer, tax, privacy, AML/CFT, sanctions, and intellectual-property review.
6. Security controls for accounts, wallet operations, and digital files.