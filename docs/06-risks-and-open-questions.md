# 06 — Risks and open questions

## Status labels
- **Decided:** explicitly stated by the project owner.
- **Proposed:** recommended direction, not validated.
- **Pending:** decision or evidence required.
- **Production blocker:** no real payments until resolved.

## Highest-priority risks
| Risk | Initial severity | Required response |
|---|---|---|
| Goldanki-controlled wallet may trigger VASP/custody/intermediation requirements | Critical | Written Brazilian legal assessment |
| Wallet/private-key compromise | Critical | Qualified infrastructure and security review |
| Lightning seller payout mechanics | High | Prove provider and payout flow |
| On-chain payout operations | High | Design wallet, fees, UTXOs, recovery |
| Seller funds and accounting reconciliation | Critical | Auditable ledger and controls |
| Refunds for irreversible payments | High | Lawful operational refund process |
| Malicious sellers/prohibited products | High | Moderation and reporting |
| Malware in digital files | High | Quarantine and scanning |
| Account takeover/payout destination fraud | High | Strong authentication and change controls |
| Fraudulent or replayed payment events | Critical | Authentication, idempotency, reconciliation |
| Quote failures or incorrect pricing | Medium/high | Reliable source, expiry, fallback |
| Free-tier limits and service costs | Medium | Monitor quotas and plan migration |
| International operation and personal data | High | Legal and privacy assessment |

## Financial questions
1. What commission percentage will apply?
2. Is commission added to the buyer's price or deducted from seller proceeds?
3. Who pays network and provider fees?
4. What minimum order value makes payouts economical?
5. What quote validity window will apply?
6. What on-chain confirmation policy is needed?
7. Which Lightning provider and payout model are suitable?
8. Which legal entity controls the receiving wallet and keys?
9. Can a regulated provider receive buyer payments and pay sellers under this model?
10. What accounting and reconciliation reports are required?
11. How are partial, excess, late, and duplicate payments handled?
12. How are seller payout destinations verified and changed?
13. What happens if buyer payment succeeds but seller payout fails?

## Commercial questions
- Is the seller or Goldanki the legal supplier to the buyer?
- Which product categories are prohibited?
- Which storefront languages will be supported?
- Must buyers have accounts?
- What minimum seller information is required?
- How will support, complaints, and disputes work?
- Will there be a standard license?
- How will updates and seller support work?

## Legal and geographic review
Assess business registration and tax, consumer/e-commerce rules, privacy and international transfers, virtual-asset service provider regulation, AML/CFT, sanctions, intellectual property, invoicing, and the treatment of sellers and buyers in every target country.

For Brazil, Banco Central do Brasil Resolutions 519, 520, and 521 establish a framework concerning authorization, operation, and certain foreign-exchange aspects of virtual-asset service providers. They took effect on February 2, 2026. Whether and how they apply to Goldanki depends on the actual facts and must be assessed by qualified counsel.

Official references:
- [Banco Central — regulatory framework overview](https://www.bcb.gov.br/en/pressdetail/2639/nota)
- [Resolution BCB No. 520/2025](https://bcb.gov.br/estabilidadefinanceira/exibenormativo?numero=520&tipo=Resolu%C3%A7%C3%A3o+BCB)

## Provider assessment
For each candidate, verify supported countries, Lightning/on-chain capabilities, custody model, seller payouts, split/settlement features, key control, fees, limits, commercial terms, KYC/AML, webhooks, security, availability, support, free-tier limits, and migration options.

## Go/no-go
Do not accept real money if the payment model has not been legally assessed, payments cannot be verified, commission and seller liabilities are not auditable, payouts are unreliable, exceptions/refunds are undefined, files are not access-controlled, or support and incident procedures are missing.

Any change to custody, provider, commission, network, target jurisdiction, or legal role requires updates to the architecture and order lifecycle.