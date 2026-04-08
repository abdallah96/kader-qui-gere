# K-Gère POS

K-Gère POS is a multi-restaurant progressive web app for managing menu, order lifecycle, stock movements, and sales analytics with role-based access.

<!-- ADD SCREENSHOT OR GIF HERE -->

Live demo: _[add demo URL here]_

## Tech stack

- Next.js 14 (App Router) + React 18 + TypeScript
- Prisma ORM + PostgreSQL
- NextAuth (Credentials provider)
- Tailwind CSS + Headless UI + Heroicons
- next-pwa

## Key features

- Multi-tenant restaurant data isolation at API and database levels (`restaurantId`-scoped users, menu items, orders, stock, and analytics).
- Role-aware navigation and access patterns for `SUPER_ADMIN`, `ADMIN`, `WAITER`, and `KITCHEN`.
- End-to-end order workflow with status transitions (`PENDING`, `PREPARING`, `READY`, `COMPLETED`, `CANCELLED`) and printable ticket generation.
- Automatic stock decrement on order creation with persisted `StockMovement` records for inventory traceability.
- Menu and category management with per-item availability, min/max stock thresholds, and unit tracking.
- Analytics endpoints and dashboards for period-based revenue, order volume, average basket, category/item performance, and low-stock alerts.
- Auth flow with restaurant bootstrap on signup (creates restaurant + admin account in a single transaction).

## Getting started

1. Clone and enter the project:
   - `git clone <your-repo-url>`
   - `cd <project-folder>`
2. Install dependencies:
   - `npm install`
3. Create `.env` from `env.example` and set these variables:
   - `DATABASE_URL`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL`
   - `NEXT_PUBLIC_APP_NAME`
   - `NEXT_PUBLIC_APP_DESCRIPTION`
4. Prepare database:
   - `npm run db:generate`
   - `npm run db:push`
   - `npm run db:seed` (optional, for sample data)
5. Run locally:
   - `npm run dev`

## Project structure

- `app/`: Next.js App Router pages, UI screens, and API routes (`app/api/*`).
- `lib/`: authentication setup, Prisma client, API hooks, and shared utilities.
- `prisma/`: schema and seed script for database models and initial data.
- `public/`: static assets and PWA artifacts (`manifest.json`, service worker files).
- `scripts/`: setup utilities (super admin and local/production helpers).