# PawRescue Workspace

## Overview

Full-stack mobile-first animal rescue app called **PawRescue**. Community-driven platform where citizens can find nearby rescue help and report distressed animals.

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Mobile**: React Native (Expo) with Expo Router
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Color Palette

- Primary green: `#1D9E75` (CTAs, active nav, rescue badges)
- Primary dark: `#085041` (headings, app bar)
- Background: `#F1EFE8` (app background, feed)
- Card surface: `#FFFFFF`
- Alert coral: `#F0997B` (SOS button)
- Deep coral: `#D85A30` (critical status, unresolved)
- Amber: `#FAC775` (in-progress status)
- Mint tint: `#E1F5EE` (rescued badge background)
- Charcoal text: `#2C2C2A`
- Muted text: `#888780`

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── mobile/             # Expo React Native app (PawRescue)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Mobile App Screens

1. **Onboarding** (`app/onboarding.tsx`) — Google OAuth sign in or guest browsing
2. **Home** (`app/(tabs)/index.tsx`) — Nearby orgs carousel, recent reports, SOS FAB
3. **Feed** (`app/(tabs)/feed.tsx`) — Street reports with animal type filters, mark rescued
4. **Post/Report** (`app/(tabs)/post.tsx`) — File a rescue report with photo upload
5. **Profile** (`app/(tabs)/profile.tsx`) — Stats, badges, own reports, sign out

## Database Schema

Tables in PostgreSQL:
- `organizations` — Animal rescue NGOs, vets, govt orgs. Seeded with 10 Chennai orgs.
- `users` — App users with stats and badges
- `rescue_reports` — Street animal reports with location, status, urgency
- `report_interactions` — Likes, comments, rescue marks

## API Endpoints

- `GET /api/orgs/nearby?lat=&lng=&radius=` — Nearby organizations sorted by Haversine distance
- `GET /api/reports?lat=&lng=&radius=&animal_type=&page=` — Paginated feed
- `POST /api/reports` — Create rescue report
- `PATCH /api/reports/:id/rescue` — Mark as rescued
- `POST /api/reports/:id/like` — Toggle like
- `POST /api/reports/:id/comment` — Add comment
- `GET /api/users/:id/profile` — User profile + reports
- `POST /api/users` — Create/get user
- `PATCH /api/users/:id` — Update user

## Badge System

Server-side badge calculation on every report/rescue:
- `first_rescuer` — 1+ reports filed
- `street_guardian` — 10+ reports filed
- `hero` — 50+ reports filed
- `community_champion` — 10+ animals marked rescued
- `early_supporter` — Joined before May 2026

## Seeded Data

10 animal rescue organizations in Chennai seeded automatically with real-sounding names, coordinates around Chennai (13.08°N, 80.27°E), phone numbers, types, and operating hours.

4 test users and 7 rescue reports pre-seeded.

## Key Files

- `artifacts/mobile/constants/colors.ts` — Design tokens
- `artifacts/mobile/context/AuthContext.tsx` — Auth state + user management
- `artifacts/mobile/context/LocationContext.tsx` — GPS + manual location
- `artifacts/mobile/hooks/useApi.ts` — All API hooks
- `artifacts/mobile/components/ReportCard.tsx` — Main feed card component
- `artifacts/mobile/components/OrgCard.tsx` — Organization card
- `artifacts/api-server/src/routes/` — Express routes

## Development

- `pnpm --filter @workspace/api-server run dev` — Run API server
- `pnpm --filter @workspace/mobile run dev` — Run Expo dev server
- `pnpm --filter @workspace/db run push` — Push schema to DB
- `pnpm --filter @workspace/api-spec run codegen` — Regenerate API types
