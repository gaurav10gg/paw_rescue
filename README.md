# PawRescue

> A community-driven mobile app for reporting and rescuing street animals in Chennai, India.

PawRescue connects everyday citizens with nearby rescue organizations, making it easy to report distressed animals, coordinate rescues, and build a community of volunteers — all from your phone.

---

## Table of Contents

- [Features](#features)
- [Screens](#screens)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Authentication](#authentication)
- [Location](#location)
- [Design System](#design-system)
- [Badge System](#badge-system)
- [Seeded Data](#seeded-data)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Features

- **Nearby Rescue Organizations** — Discover NGOs, veterinary clinics, and government shelters sorted by distance, with one-tap Call and WhatsApp buttons
- **Community Feed** — Browse all rescue reports from the community, filtered by animal type (Dog, Cat, Bird, Cattle, Wildlife) and rescue status
- **File a Rescue Report** — Submit reports with photo (camera or gallery), animal type, urgency level, location, and volunteer availability flag
- **SOS Button** — Prominent one-tap SOS floating button on the home screen to instantly file an emergency report
- **Mark as Rescued** — Any signed-in user can confirm that a reported animal has been helped, triggering haptic feedback and badge recalculation
- **Badge System** — Five achievement badges earned automatically based on your contribution history
- **Guest Mode** — Browse and read all reports without an account; sign in to participate
- **Skeleton Loading** — Smooth skeleton placeholder screens while data loads
- **Pull to Refresh** — Refresh any screen with a swipe down

---

## Screens

### Home
The main landing screen. Shows:
- Current city / GPS location pill (tap to change city manually)
- Horizontally scrollable nearby rescue organization cards with Call and WhatsApp buttons
- A feed of the 5 most recent rescue reports from your area
- A coral-colored SOS floating action button that jumps directly to the report form

### Feed (Street Reports)
Full paginated list of community rescue reports. Includes:
- Filter bar to narrow by animal type: All, Dog, Cat, Bird, Cattle, Wildlife
- Each card shows reporter name, location, time ago, animal type, urgency badge, status badge, photo (expandable), description, likes, comments, and a "Mark Rescued" button
- Pull to refresh

### Post (File a Report)
Form to submit a new rescue report:
- Animal type selector (Dog, Cat, Bird, Cattle, Wildlife, Other)
- Urgency level (Critical / Moderate / Stable) with color coding
- Photo upload (camera or gallery, up to 3 photos)
- Description text field
- Location (auto-filled from GPS)
- Volunteer availability toggle
- Submits to the API and resets the form on success

### Profile
Personal stats and activity:
- Avatar with first letter of name, display name, and city
- Stats row: Reports Filed, Animals Rescued, Volunteer Points
- Badge showcase — 5 badges shown as cards; unearned badges appear grayed out
- My Reports list — all reports filed by this user with status badges
- Settings: Sign Out button
- Guest users see a prompt to sign in

---

## Tech Stack

### Mobile (Frontend)
| Library | Purpose |
|---|---|
| Expo SDK 51 | Cross-platform mobile framework |
| React Native | UI rendering |
| Expo Router | File-based navigation and tab layout |
| React Query (`@tanstack/react-query`) | Server state management, caching, refetch |
| Expo Image Picker | Camera and photo library access |
| Expo Haptics | Tactile feedback on key interactions |
| Expo Location | GPS coordinates |
| AsyncStorage | Persisting user session locally |
| `@expo/vector-icons` (Feather) | Icon set |
| `react-native-safe-area-context` | Safe area insets |

### Backend (API)
| Library | Purpose |
|---|---|
| Node.js + Express | HTTP server |
| PostgreSQL | Relational database |
| Drizzle ORM | Type-safe database queries |
| `pg` | PostgreSQL client |

---

## Architecture

```
┌─────────────────────────────────────────┐
│            Expo Mobile App              │
│                                         │
│  ┌──────────┐  ┌──────────────────────┐ │
│  │  Screens │  │  Context Providers   │ │
│  │  (Tabs)  │  │  AuthContext         │ │
│  └────┬─────┘  │  LocationContext     │ │
│       │        └──────────────────────┘ │
│  ┌────▼──────────────────────────────┐  │
│  │         useApi.ts hooks           │  │
│  │  (React Query + fetch)            │  │
│  └────────────────┬──────────────────┘  │
└───────────────────┼─────────────────────┘
                    │ HTTPS
┌───────────────────▼─────────────────────┐
│          Express API Server             │
│                                         │
│  /api/orgs   /api/reports  /api/users   │
└───────────────────┬─────────────────────┘
                    │
┌───────────────────▼─────────────────────┐
│              PostgreSQL                 │
│                                         │
│  organizations  rescue_reports          │
│  users          report_interactions     │
└─────────────────────────────────────────┘
```

---

## Project Structure

```
├── artifacts/
│   ├── mobile/                        # Expo React Native app
│   │   ├── app/
│   │   │   ├── (tabs)/
│   │   │   │   ├── _layout.tsx        # Tab bar configuration
│   │   │   │   ├── index.tsx          # Home screen
│   │   │   │   ├── feed.tsx           # Street reports feed
│   │   │   │   ├── post.tsx           # File a report form
│   │   │   │   └── profile.tsx        # User profile & badges
│   │   │   ├── onboarding.tsx         # Sign in / guest screen
│   │   │   └── _layout.tsx            # Root layout with providers
│   │   ├── components/
│   │   │   ├── OrgCard.tsx            # Rescue organization card
│   │   │   ├── ReportCard.tsx         # Rescue report card
│   │   │   ├── StatusBadge.tsx        # Status and urgency badges
│   │   │   ├── SkeletonLoader.tsx     # Loading placeholder UI
│   │   │   ├── ErrorBoundary.tsx      # React error boundary
│   │   │   └── ErrorFallback.tsx      # Error fallback screen
│   │   ├── context/
│   │   │   ├── AuthContext.tsx        # User session management
│   │   │   └── LocationContext.tsx    # GPS and manual city
│   │   ├── hooks/
│   │   │   ├── useApi.ts              # All API calls via React Query
│   │   │   └── useColors.ts           # Color palette hook
│   │   └── constants/
│   │       └── colors.ts              # Design tokens
│   │
│   └── api-server/                    # Express REST API
│       └── src/
│           ├── routes/
│           │   ├── orgs.ts            # Organization endpoints
│           │   ├── reports.ts         # Report CRUD endpoints
│           │   ├── users.ts           # User profile & badges
│           │   └── health.ts          # Health check
│           ├── lib/
│           │   └── logger.ts          # Request logger
│           ├── app.ts                 # Express app setup
│           └── index.ts               # Server entry point
```

---

## Database Schema

### `organizations`
| Column | Type | Description |
|---|---|---|
| id | serial | Primary key |
| name | text | Organization name |
| type | text | `NGO`, `VET`, or `GOVT` |
| address | text | Street address |
| lat / lng | numeric | GPS coordinates |
| contact_phone | text | Phone number |
| contact_whatsapp | text | WhatsApp number |
| operating_hours | text | Hours string (e.g. "9 AM - 6 PM daily") |
| is_active | boolean | Whether currently active |

### `users`
| Column | Type | Description |
|---|---|---|
| id | serial | Primary key |
| name | text | Display name |
| email | text | Email address (unique) |
| avatar_url | text | Profile picture URL |
| city | text | User's city |
| reports_filed | integer | Count of reports filed |
| rescues_marked | integer | Count of rescue confirmations |
| volunteer_points | integer | Accumulated points |
| badges | text[] | Array of earned badge keys |
| created_at | timestamp | Account creation time |

### `rescue_reports`
| Column | Type | Description |
|---|---|---|
| id | serial | Primary key |
| reporter_id | integer | FK → users |
| animal_type | text | Dog, Cat, Bird, Cattle, Wildlife, Other |
| urgency | text | `CRITICAL`, `MODERATE`, or `STABLE` |
| status | text | `OPEN`, `IN_PROGRESS`, or `RESCUED` |
| description | text | Report description |
| photo_urls | text[] | Array of image URLs |
| address_text | text | Human-readable location |
| lat / lng | numeric | GPS coordinates |
| is_volunteer_available | boolean | Reporter can help in person |
| like_count | integer | Number of likes |
| comment_count | integer | Number of comments |
| created_at | timestamp | Report time |

### `report_interactions`
| Column | Type | Description |
|---|---|---|
| id | serial | Primary key |
| report_id | integer | FK → rescue_reports |
| user_id | integer | FK → users |
| type | text | `like` or `comment` |
| content | text | Comment text (nullable) |
| created_at | timestamp | Interaction time |

---

## API Reference

Base URL: `https://<your-domain>/api`

### Organizations

| Method | Endpoint | Query Params | Description |
|---|---|---|---|
| GET | `/orgs/nearby` | `lat`, `lng`, `radiusKm` | Get organizations within radius, sorted by distance |

### Reports

| Method | Endpoint | Query Params / Body | Description |
|---|---|---|---|
| GET | `/reports` | `lat`, `lng`, `animalType`, `page`, `limit` | List reports (paginated, filterable) |
| GET | `/reports/:id` | — | Get a single report with reporter info |
| POST | `/reports` | `{ reporterId, animalType, urgency, description, addressText, lat, lng, photoUrls, isVolunteerAvailable }` | Create a new report |
| PATCH | `/reports/:id/rescued` | `{ userId }` | Mark a report as rescued |
| POST | `/reports/:id/like` | `{ userId }` | Toggle like on a report |

### Users

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users/:id` | Get user profile, stats, badges, and recent reports |
| POST | `/users/:id/recalculate-badges` | Recalculate and update earned badges |

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Server health check |

---

## Authentication

PawRescue uses a simulated Google Sign-In flow backed by AsyncStorage for session persistence. The auth state is managed globally via `AuthContext`.

**Flow:**
1. On first launch, users land on the Onboarding screen
2. They can **Sign In with Google** (simulated — maps to a seeded test user) or **Continue as Guest**
3. On subsequent launches, the stored user ID is rehydrated from AsyncStorage and the profile is re-fetched from the API
4. Signing out clears AsyncStorage and resets auth state

**Guest users** can view all reports and organizations but cannot file reports, like, or mark rescues.

> In production this would integrate a real OAuth provider (Google, Apple) using Expo AuthSession.

---

## Location

Location is managed via `LocationContext` using `expo-location`.

- On app load, GPS permission is requested and coordinates are resolved
- If permission is denied, the app falls back to the default Chennai coordinates (`13.0827, 80.2707`)
- The location pill in the Home header shows the current city and lets users tap to manually override it
- All nearby queries (`/api/orgs/nearby`) use the Haversine formula server-side to calculate distances

---

## Design System

| Token | Value | Usage |
|---|---|---|
| Primary Green | `#1D9E75` | Buttons, badges, active states |
| Dark Green | `#085041` | Headings, strong text |
| Background | `#F1EFE8` | Screen backgrounds |
| Card | `#FFFFFF` | Card surfaces |
| Coral (SOS) | `#D85A30` | SOS button, Critical urgency |
| Muted | `#F5F3EC` | Placeholder surfaces |
| Muted Foreground | `#888780` | Secondary text, icons |
| Mint Tint | `#E1F5EE` | Rescued badge background |

All colors are accessed through the `useColors()` hook which supports light and dark mode switching.

---

## Badge System

Badges are stored as a string array on the user record and recalculated server-side after every significant action (filing a report, marking a rescue).

| Badge | Icon | Requirement |
|---|---|---|
| First Rescuer | Award | File your first report |
| Street Guardian | Shield | File 10 or more reports |
| Hero | Star | File 50 or more reports |
| Community Champion | Zap | Mark 10 or more animals as rescued |
| Early Supporter | Heart | Joined within the first month of the app's launch |

---

## Seeded Data

The database ships with real Chennai rescue data so the app feels populated immediately.

**Organizations (10)**
- Blue Cross of India
- RSPCA Chennai
- Greater Chennai Corporation Vets (GOVT)
- CUPA Chennai
- Animal Rescue Chennai
- People for Animals — Chennai Chapter
- Madras Veterinary College Animal Hospital
- Chennai SPCA
- Humane Society India — Chennai
- Wildlife SOS Chennai

**Users (4)** — Test accounts for development

**Rescue Reports (7)** — Sample reports across Chennai neighbourhoods with varied animal types, urgency levels, and statuses (Open, In Progress, Rescued)

---

## Getting Started

### Prerequisites

- Node.js 18 or later
- pnpm (`npm install -g pnpm`)
- PostgreSQL database
- Expo Go app on your phone (iOS or Android)

### 1. Clone the repository

```bash
git clone https://github.com/gaurav10gg/paw_rescue.git
cd paw_rescue
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Set up environment variables

Create a `.env` file in `artifacts/api-server/` with:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/pawrescue
PORT=3001
```

Create a `.env` file in `artifacts/mobile/` with:

```env
EXPO_PUBLIC_DOMAIN=localhost:3001
```

### 4. Seed the database

```bash
pnpm --filter @workspace/api-server run db:seed
```

### 5. Start the API server

```bash
pnpm --filter @workspace/api-server run dev
```

### 6. Start the mobile app

```bash
pnpm --filter @workspace/mobile run dev
```

Scan the QR code shown in the terminal with the **Expo Go** app on your phone.

---

## Environment Variables

| Variable | Where | Description |
|---|---|---|
| `DATABASE_URL` | API Server | PostgreSQL connection string |
| `PORT` | API Server | Port for the Express server |
| `SESSION_SECRET` | API Server | Secret key for session signing |
| `EXPO_PUBLIC_DOMAIN` | Mobile | Domain of the API server (no `https://` prefix) |

---

## Roadmap

- [ ] Real Google / Apple OAuth via Expo AuthSession
- [ ] Push notifications when a nearby report is filed
- [ ] In-app comments thread on each report
- [ ] Map view with pins for all nearby reports and orgs
- [ ] Offline support with optimistic updates
- [ ] Admin dashboard for rescue organizations to manage and respond to reports
- [ ] Multi-city support beyond Chennai
- [ ] Share report to WhatsApp / social media

---

## Contributing

Contributions are welcome! Here's how to get started:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Make your changes and commit: `git commit -m "Add your feature"`
4. Push to your fork: `git push origin feature/your-feature-name`
5. Open a Pull Request on GitHub

Please follow the existing code style and keep components small and focused.

---

## License

This project is licensed under the MIT License.

---

Built with care for street animals in Chennai.
