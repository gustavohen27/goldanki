# 03 — Marketplace terms and intermediation policy

> Product-policy draft only. It is not a final contract or legal advice. Qualified counsel must review it before publication or real payments.

## Purpose and platform role
Goldanki intends to provide infrastructure for independent sellers to list and sell digital products. The platform coordinates catalog, checkout, order records, payment processing, seller accounting and payouts, digital delivery, support, and reporting.

The selected direction is for the buyer to pay a business-owned Goldanki receiving wallet/account provisioned through a specialized provider. Goldanki records the gross receipt, deducts its disclosed percentage commission, and automatically forwards the seller's net proceeds after required payment confirmation, ledger, destination, provider, and risk checks. This is not a direct-to-seller flow. The exact legal custody arrangement, platform role, and authorization requirements require professional review.

## Parties
- Sellers must provide accurate information and own or be authorized to commercialize each product.
- Buyers must review descriptions, formats, compatibility, licenses, prices, and delivery terms before paying.
- Goldanki operates the platform, applies marketplace rules, coordinates payment and payout workflows, maintains records, and provides support/reporting channels.

## Required listing information
Show product name and accurate description; seller identity; representative previews; file formats and approximate size; software requirements; included/excluded content; license and restrictions; attribution requirements; update/support policy; USD price and estimated BTC amount; quote source, timestamp, and validity; commission and known fees; delivery and refund conditions.

Prohibit malware, unlawful content, counterfeit goods, unauthorized material, and misleading listings.

## Price and commission
Catalog prices use USD. Checkout converts to BTC using an identified quote. Commission rate, calculation base, and fee allocation remain pending. Before payment, disclose USD price, BTC amount, quote and timestamp, expiry, commission and calculation basis, known network/provider fees, and total payable. Never silently change an existing order amount.

## Order and payment
Record unique order ID, product/offer version, seller, buyer, accepted license/version, USD price, quote, expected BTC amount, commission, network, expiry, and state.

Intended flow:
1. Buyer pays the Goldanki-controlled receiving destination.
2. A trusted technical source verifies the payment.
3. Gross receipt is recorded against the order.
4. Commission and seller net payable are recorded.
5. After required checks pass, the system automatically instructs the provider to send the seller payout to the verified seller destination.
6. Payout is independently verified and reconciled.
7. The order is completed and download access is enabled when all delivery conditions are met.

Do not represent seller proceeds as paid merely because the buyer's payment was detected. Buyer payment confirmation, payout instruction, payout submission, and payout confirmation are separate events. Automatic payout must not bypass required confirmation, reconciliation, or risk controls.

## Confirmation
A click, screenshot, transaction hash supplied by the buyer, or buyer statement is not proof by itself. Confirmation must come from a verifiable technical source validated server-side. Distinguish instruction created, payment detected, payment confirmed, insufficient, excess, late, failed, expired, payout pending, payout sent, and payout confirmed.

## Digital delivery
Release a file only when the order is valid, payment has reached the required state, relevant accounting/payout conditions are satisfied, buyer authorization is verified server-side, and the file has passed security checks. Use temporary download authorization, not permanent public links.

## Licenses and intellectual property
Buying a file does not automatically transfer copyright, exclusivity, or redistribution rights. Sellers must have sufficient rights or authorization. Provide a reporting and review/takedown procedure.

## Refunds, cancellations, and disputes
Bitcoin does not provide a card-style chargeback. A confirmed transaction cannot simply be reversed in an admin panel. A refund is a new outgoing transaction, not a reversal of the original payment. Define cancellation before payment, late/partial/excess/duplicate payments, refund approval and execution, failed/defective delivery, evidence, timelines, and escalation. Do not promise automatic refunds without a real approved mechanism. Mandatory consumer rights cannot be waived.

## Support, moderation, and acceptance
Maintain an order event history with timestamp, actor, event type, and non-sensitive reference. Support must never request seed phrases, private keys, or wallet passwords. Restrict listings/accounts for suspected fraud, malware, rights infringement, abuse, or legal requirements; record reasons and provide an appropriate appeal path. Store accepted terms version, language, timestamp, and context. Material changes may require renewed acceptance.

## Mandatory legal review
Assess operating entity and legal role, virtual-asset service provider rules, consumer/e-commerce law, seller status, privacy and international transfers, tax, AML/CFT, sanctions, intellectual property, invoicing, refunds, and target countries.