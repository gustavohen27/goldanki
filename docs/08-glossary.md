# 08 — Beginner-friendly glossary

| Term | Plain-language explanation |
|---|---|
| Bitcoin (BTC) | The cryptocurrency Goldanki initially intends to accept. |
| Satoshi (sat) | The smallest Bitcoin unit. 1 BTC = 100,000,000 satoshis. |
| Blockchain | A shared transaction record maintained by a network of computers. |
| On-chain | A payment recorded directly on Bitcoin's base blockchain. |
| Lightning Network | A network built on Bitcoin for fast payments, usually with lower fees. |
| Wallet | An application or device used to control cryptocurrency. |
| Address | A public identifier used to receive a particular type of payment. It is not a password. |
| Private key | A secret that authorizes spending. Never share it. |
| Seed phrase | Words that can restore a wallet. Never send it to Goldanki or commit it to GitHub. |
| Invoice | A payment request, often with an amount and expiry, commonly used by Lightning wallets. |
| Quote | The reference price of an asset against another currency, such as BTC/USD. |
| USDT | A stablecoin designed to track the US dollar. Initially reference-only, not a payment method. |
| Stablecoin | A cryptoasset designed to track a reference value. It still carries risks. |
| Commission | The percentage of a sale retained by Goldanki as its platform fee. |
| Payment split | Dividing a payment among recipients. Support depends on the network and provider. |
| Custodial model | A model in which a service controls or holds assets on behalf of users. |
| Non-custodial model | A model in which the platform does not control or hold users' funds. |
| Intermediary | A service that facilitates transactions between parties; legal meaning depends on applicable rules. |
| Payment orchestration | Software coordinating payment requests, events, accounting, and payout instructions. |
| Accounting ledger | An auditable record of receipts, fees, amounts owed, and payouts. |
| Webhook | An automatic notification between services. It must be authenticated. |
| Idempotency | Preventing the same event from being processed twice and duplicating an operation. |
| Confirmation | Evidence that a transaction is included in the blockchain; required confidence depends on context. |
| Testnet / Signet | Bitcoin testing environments. Test coins have no value on the main network. |
| UTXO | An unspent transaction output that can be used in a later transaction. |
| KYC | Customer identity verification, where required. |
| AML/CFT | Controls against money laundering and terrorist financing. |
| LGPD | Brazil's General Data Protection Law. |
| XSS | A vulnerability that allows malicious content to execute in another user's browser. |
| MVP | Minimum Viable Product: the first version with essential functionality. |

## Security rules
1. Never share a seed phrase or private key, including with support.
2. Never install a wallet or browser extension from an unsolicited link.
3. Before sending Bitcoin, verify network, address, amount, and recipient.
4. Confirmed Bitcoin transactions generally cannot be undone by an administrator.
5. Testnet and Signet coins are not real money.
6. A payment screenshot does not prove payment completion.
7. Goldanki staff must never ask for a seed phrase to release a purchase.

## Simple buyer-facing explanations
- **Bitcoin on-chain:** “Pay over the Bitcoin main network. Confirmation may take time, and the network fee can vary.”
- **Bitcoin Lightning:** “Pay over the Lightning Network. Payments are usually fast. Your wallet must support Lightning.”

Final customer-facing text must match the selected provider and be reviewed before launch.