# 09 — Development setup and first implementation sprint

## Goal

Start building Goldanki locally while the company is not yet formalized. This phase is for development and simulated workflows only. It must not process real customer funds or real crypto-asset payouts.

## Cost constraints

- Use free local development tools already available to the project owner.
- Do not subscribe to hosting, database, wallet, or payment services just to start.
- Prefer local development and mocked provider adapters until a real provider has passed technical and legal review.
- Keep paid infrastructure decisions reversible.

## Proposed application foundation

The current preferred starting point is:

- Next.js with the App Router
- TypeScript with strict type checking
- Tailwind CSS for styling
- ESLint for code quality
- Vitest for unit tests when the first business logic is introduced
- PostgreSQL-compatible data model, with the final hosted database provider deferred

These are implementation candidates, not irreversible decisions. Confirm compatibility and current stable versions during project bootstrap. Do not introduce Supabase or another hosted backend until the data model, free-tier limits, security requirements, and expected costs have been reviewed.

## Initial application boundaries

Keep the code organized around these responsibilities:

- `app/`: routes, layouts, and page composition
- `components/`: reusable interface components
- `features/`: marketplace capabilities grouped by domain
- `lib/`: shared utilities and configuration
- `server/`: server-only business logic and integrations
- `tests/`: unit and integration tests
- `docs/`: project decisions and operating procedures

The browser must never be trusted to calculate payment success, commission balances, seller payout eligibility, or download authorization.

## First implementation sprint

1. Bootstrap a clean Next.js + TypeScript application.
2. Enable strict TypeScript and lint/build checks.
3. Create a minimal responsive Goldanki shell without committing to a final visual identity redesign.
4. Add English-only technical identifiers and source comments.
5. Add a Portuguese/English localization strategy for customer-facing text, without translating the technical project artifacts.
6. Establish environment variable conventions and a safe `.env.example` containing placeholders only.
7. Add a test command and a first smoke test.
8. Document exact local run, lint, test, and build commands.

## Security rules from the first commit

- Never commit API keys, passwords, access tokens, wallet seed phrases, private keys, or webhook secrets.
- Never put provider secrets in browser-exposed variables.
- Use fictional test data only.
- Keep payment and wallet integrations behind server-side interfaces.
- Do not create a production wallet or request real deposits during development.
- Do not represent a simulated payment as a real Bitcoin payment.

## Completion checklist

- [ ] Application installs from a clean checkout.
- [ ] Development server starts locally.
- [ ] Lint passes.
- [ ] Type checking passes.
- [ ] Tests pass.
- [ ] Production build passes.
- [ ] No secrets or real personal data are present in the repository.
- [ ] The README explains local setup and the simulated-only status.

## Next architectural decisions

Before adding a database or authentication provider, define the first domain model for users, seller profiles, products, product files, and publication states. Then compare local PostgreSQL, hosted free tiers, backup/export options, regional availability, and costs. Payment-provider selection remains a separate gate.
