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
| Provider or business-wallet compromise | Critical | Provider due diligence, custody/key-control review, strong account security, and incident plan |
| Automatic Lightning seller payout mechanics | High | Prove provider supports the exact receipt-to-payout flow |
| Automatic on-chain payout operations | High | Prove provider payout workflow, fee handling, limits, and recovery |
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
7. Which provider supports a business-owned receiving account and automated seller payouts for Goldanki's target jurisdictions?
8. Who legally controls the wallet and private keys under the provider contract, and what does 'business-owned' mean operationally?
9. Can the provider lawfully receive buyer payments and pay sellers under this exact marketplace model?
10. What accounting and reconciliation reports are required?
11. How are partial, excess, late, and duplicate payments handled?
12. How are seller payout destinations verified and changed?
13. What happens if buyer payment succeeds but the automatic seller payout fails, is delayed, or is rejected?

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
For each candidate, verify supported countries, business-account eligibility, Lightning/on-chain capabilities, custody model and legal key control, automated seller payouts, payout destination verification, split/settlement features, fees, limits, commercial terms, KYC/AML responsibilities, authenticated webhooks, idempotency support, security, availability, support, free-tier limits, and migration options.

## Go/no-go
Do not accept real money if the payment model has not been legally assessed, payments cannot be verified, commission and seller liabilities are not auditable, payouts are unreliable, exceptions/refunds are undefined, files are not access-controlled, or support and incident procedures are missing.

Any change to custody, provider, commission, network, target jurisdiction, or legal role requires updates to the architecture and order lifecycle.

## Initial payment-provider research (8 December 2026)

This is a preliminary public-documentation review, not provider approval or legal due diligence. Product capabilities, availability, pricing, and regulatory status must be confirmed directly with each provider.

| Candidate | Publicly documented strengths | Important gaps for Goldanki | Initial assessment |
|---|---|---|---|
| Foxbit Pay / Foxbit Empresas (Brazil) | Business account under CNPJ; Bitcoin on-chain and Lightning acceptance; API, payment status, webhooks; crypto balance can remain in BTC or be converted to BRL. | Public material describes merchant collection into the company's Foxbit business account. It does not establish marketplace subaccounts, seller-specific BTC payouts, automatic percentage split settlement, or API-driven payout to arbitrary seller wallets. Exact fees are provided during contracting. | Strong candidate for a discovery call because of Brazilian business onboarding and BTC/Lightning acceptance, but not yet proven to support the marketplace payout model. |
| OpenNode | Bitcoin payment and payout infrastructure; published typical processing fees of 1%; scheduled weekly transfers and instant Lightning/on-chain withdrawals are documented. | Public fee page does not establish Brazil onboarding eligibility, marketplace split settlement, seller subaccounts, or automated per-order seller payouts. Pricing and country support need written confirmation. | Possible Bitcoin infrastructure candidate; not validated for Goldanki's full flow. |
| BTCPay Server | Open-source Bitcoin payment server; Greenfield API; supports on-chain/Lightning payout methods and payout APIs. | Official Pull Payments documentation says the normal workflow requires sender approval and payment; automatic approval does not itself send funds. Self-hosting, node/liquidity operations, key custody, and operational security remain Goldanki's responsibility. | Useful technical reference or future self-hosted option, but conflicts with the selected preference for a specialized managed provider and fully automated payouts unless additional engineering and controls are built. |
| Hodle API (Brazil) | API documents subaccounts, KYC, non-custodial wallets, Bitcoin Lightning, transfers, signed webhooks, and reconciliation. | Public overview emphasizes BRL/Pix, Lightning, and stablecoins. It does not establish a BTC merchant checkout that receives buyer BTC and automatically splits/pays seller BTC. Wallet signing credentials and custody model require careful review. | Worth asking for a technical/commercial clarification; not yet a fit based on public documentation. |
| PayBito / Noteller and similar marketplace gateways | Public marketing claims crypto marketplace split settlement or automated wallet payouts. | Public claims alone do not establish Brazil eligibility, legal authorization, contractual custody model, reliability, fees, API details, or support for the exact BTC-only buyer / BTC seller payout flow. | Do not shortlist as approved providers without extensive due diligence. |

### Key findings

1. No reviewed public source proves that a provider currently satisfies all Goldanki requirements at once: Brazil business onboarding, buyer BTC checkout, business-owned receiving setup, percentage commission, automated seller-specific BTC payouts, auditable events, and acceptable legal/custody terms.
2. Foxbit Pay is the most locally relevant first contact for merchant BTC/Lightning acceptance, but its public material does not prove marketplace split/payout support.
3. BTCPay Server explicitly documents that its standard pull-payment flow is not automatically paid merely because claims are auto-approved. Do not assume it provides turnkey automatic seller settlement.
4. A provider account in the company's name is not by itself proof that the company controls the private keys or that the legal custody model matches the business intention.
5. Do not create a production account, submit sensitive company documents, or transfer funds until the provider's legal entity, onboarding requirements, contract, fees, custody model, and regulatory status have been reviewed.

### Questions to send providers

- Do you onboard a Brazilian marketplace company (CNPJ) that has third-party sellers?
- Can buyers pay exclusively in Bitcoin, both Lightning and on-chain?
- Can the receiving account/wallet be held in the marketplace company's legal name?
- Can your API automatically allocate a percentage commission to the platform and the remaining BTC to each seller?
- If not, can your API initiate automatic BTC payouts to arbitrary verified seller wallets after our backend confirms the order?
- Are seller subaccounts or beneficiary records supported? What KYC/KYB is required for each seller?
- Who controls the private keys? Is the arrangement custodial, non-custodial, or provider-custodied?
- Which legal entity contracts with Goldanki, and what authorizations does it hold for services in Brazil?
- What are the exact collection, payout, withdrawal, network, conversion, monthly, and minimum fees?
- Are there minimum payout amounts, daily limits, holding periods, reserves, or manual review triggers?
- Are webhooks signed? Are events idempotent and do they expose payment and payout transaction references?
- What happens on underpayment, overpayment, late payment, payout failure, account suspension, or refund?
- Can the provider supply a sandbox and written API documentation before commercial onboarding?

### Current recommendation

Start with a no-cost technical and commercial discovery conversation with Foxbit Empresas and Hodle, and request written answers to the questions above. Keep OpenNode as a comparison candidate. Use BTCPay Server documentation as a technical benchmark, not as the selected provider at this stage.

Do not select a provider until the exact receive → ledger → commission → seller payout flow is demonstrated in a sandbox and reviewed for Brazilian legal suitability.