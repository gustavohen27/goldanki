# 04 — Order and payment lifecycle

## Purpose
Define the purchase lifecycle from checkout through buyer payment, seller payout, and digital delivery. Implementation depends on approval of the custodial/intermediary payment model.

## Suggested states
| State | Meaning | Download? |
|---|---|---|
| draft | Checkout not started | No |
| awaiting_payment | Valid instructions created | No |
| payment_detected | Payment observed, not final | No |
| payment_confirmed | Required payment confirmation reached | Not until other checks pass |
| seller_payable_recorded | Seller net amount recorded in ledger | Not necessarily |
| payout_pending | Seller payout queued/processing | No |
| payout_sent | Payout transaction submitted | Depends on delivery policy |
| payout_confirmed | Seller payout reached required confirmation | Yes, after other checks |
| delivery_available | Download authorized | Yes |
| completed | Normal order flow completed | Per license |
| expired | Payment instruction expired | No |
| underpaid / overpaid | Amount below / above expected | No, not automatically |
| late_payment | Payment after expiry | No, not automatically |
| payment_failed | Attempt failed | No |
| refund_requested / refund_processing / refunded | Refund lifecycle | Per recorded decision |
| disputed | Case under review | Per recorded decision |
| cancelled | Cancelled before financial completion | No |

Transitions must be explicit. Repeated events must not duplicate delivery, commission, ledger entries, or payouts.

## Normal intended flow
1. Buyer selects product and license.
2. Server validates offer and seller.
3. System obtains BTC/USD quote and records source/time.
4. System calculates BTC amount using documented rounding.
5. Commission is calculated.
6. Checkout displays amounts, network, expiry, and instructions.
7. Order and payment attempt are persisted.
8. Payment service observes transaction or sends authenticated event.
9. Server validates network, destination, amount, order, expiry, and event identity.
10. Server applies network confirmation policy.
11. Gross receipt, commission, and seller payable are recorded in the ledger.
12. When automatic payout eligibility rules pass, the server instructs the selected provider to send the seller's net proceeds to the verified destination.
13. Provider payout status is verified and reconciled; failures or anomalies are routed to review.
14. Order is confirmed and download access authorized.
15. Buyer and seller can review order history.

The browser must never mark an order as paid.

## Commission and accounting
The commission is percentage-based, but its rate, calculation base, whether it is added to buyer price or deducted from seller proceeds, satoshi rounding, minimums, network/provider fee allocation, and treatment of partial, excess, and refunded payments remain pending. Define automatic payout eligibility, provider payout fees, destination verification, retry limits, and exception holds. Store immutable order-time rules. Rate changes must not modify old orders. Store immutable order-time rules. Rate changes must not modify old orders.

Use an auditable append-only ledger. Every receipt, commission, seller liability, payout, refund, and adjustment must be represented and reconciled. Do not rely only on a mutable seller-balance field.

## Lightning
A Lightning invoice generally identifies a recipient, amount, and expiry. If the buyer pays Goldanki, seller payout is a separate operation unless the selected provider explicitly supports the required settlement model. Automatic seller payout therefore depends on provider capabilities and is not implied by Lightning itself. Prevent duplicate event processing. Expired, failed, or unsettled payments must not release products. Verify provider custody, payout, fee, and jurisdictional terms.

## On-chain
Define confirmation requirements based on risk and amount. Handle chain reorganizations, replacement, insufficient fees, unconfirmed transactions, wrong destinations, and recovery. Multiple transaction outputs do not, by themselves, constitute a custody and payout system.

## Idempotency
Each order, payment attempt, external event, ledger operation, and payout needs a unique identifier. Reprocessing an event must not duplicate a purchase, download, commission, or payout. Use unique constraints and transactional processing.

## Quotes and expiry
Persist quote provider/rate; show USD, BTC, source, timestamp, and expiry. Do not silently recalculate an expired order. Create a new attempt or route late payments to review.

## Required tests
Correct, partial, excess, duplicate, late, expired, wrong-network, delayed-confirmation payments; invalid/replayed webhooks; provider outage; incompatible wallet; changed payout destination; automatic payout triggered only once; payout failure and retry; payout to an unverified/changed destination; provider reports success but chain settlement fails; ledger mismatch; insufficient payout; and failure between payment confirmation and download authorization.

## Refunds and receipts
A refund is a new outgoing operation. Record request, reason, decision, approver, verified destination, amount, fee, transaction reference, and state. Never request private keys or seed phrases. Receipts should include order ID, timestamp, product, seller, license, USD/BTC amount, quote/source, network, commission, payment status, seller payout status, and appropriate technical reference. Never expose secrets or excessive personal data.