# Goldanki

**Defiatize.** A new way to buy and sell.

Goldanki is a peer-to-peer marketplace where people can discover and list products and services, connect directly, and agree on payment methods with each other.

## Current direction

- Launch in Brazil, with international expansion as a future goal.
- Support listings for digital products, physical goods, and services.
- Let buyers and sellers communicate and complete transactions directly.
- Keep listing publication free, with an initial limit of five active listings per seller.
- Prioritize Bitcoin as an option while allowing other payment methods, including Pix.
- Goldanki does not hold funds or process payments in the initial version.

## Technology

The initial web application uses Next.js, React, and TypeScript. The architecture will evolve incrementally as product requirements are implemented.

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

## Project status

The first responsive homepage and visual foundation are in place. Authentication, listing management, image storage, search backed by real data, moderation, and seller profiles are planned for subsequent milestones.


## Authentication setup

The application includes email/password authentication and Google OAuth using Supabase Auth.

1. Copy `.env.example` to `.env.local`.
2. Add your Supabase Project URL and publishable key to `.env.local`.
3. In Supabase Dashboard, configure Google under **Authentication → Sign In / Providers** and add the Google OAuth client credentials.
4. Under **Authentication → URL Configuration**, add `http://localhost:3000/auth/callback` to the allowed redirect URLs for local development.
5. Run `npm install` and then `npm run dev`.

Never place a Supabase secret or service-role key in a `NEXT_PUBLIC_` variable or in browser code.
