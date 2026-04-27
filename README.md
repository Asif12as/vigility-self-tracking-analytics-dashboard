# Interactive Product Analytics Dashboard (Self-Tracking)

This project is a production-grade full-stack dashboard that tracks and visualizes its own usage. Every major interaction triggers a backend call, is persisted to PostgreSQL, and later appears in analytics.

## Tech Stack

- Frontend: React (Vite)
- Backend: Node.js (Express)
- Database: PostgreSQL (Supabase)
- Charts: Apache ECharts
- Auth: JWT in HTTP-only cookies
- Styling: Claymorphism CSS

## Project Structure (Clean Architecture)

Backend: [server](file:///c:/Users/mda95/Desktop/vigility_assignment/server)

- [controllers](file:///c:/Users/mda95/Desktop/vigility_assignment/server/controllers): HTTP handlers
- [routes](file:///c:/Users/mda95/Desktop/vigility_assignment/server/routes): route definitions + validation wiring
- [middlewares](file:///c:/Users/mda95/Desktop/vigility_assignment/server/middlewares): auth, validation, error handling
- [models](file:///c:/Users/mda95/Desktop/vigility_assignment/server/models): database access
- [services](file:///c:/Users/mda95/Desktop/vigility_assignment/server/services): business logic
- [config](file:///c:/Users/mda95/Desktop/vigility_assignment/server/config): env + database connection

Frontend: [client](file:///c:/Users/mda95/Desktop/vigility_assignment/client)

- [pages](file:///c:/Users/mda95/Desktop/vigility_assignment/client/src/pages): Login/Register/Dashboard
- [components](file:///c:/Users/mda95/Desktop/vigility_assignment/client/src/components): clay components + charts + filters
- [context](file:///c:/Users/mda95/Desktop/vigility_assignment/client/src/context): Auth + Analytics state
- [services](file:///c:/Users/mda95/Desktop/vigility_assignment/client/src/services): API client (cookies enabled)
- [utils](file:///c:/Users/mda95/Desktop/vigility_assignment/client/src/utils): cookie helpers

## Database (Supabase / PostgreSQL + Prisma)

This project uses Prisma connected to Supabase Postgres via `DATABASE_URL`.

Schema source of truth:

- Prisma schema: [schema.prisma](file:///c:/Users/mda95/Desktop/vigility_assignment/server/prisma/schema.prisma)
- Optional SQL schema (if you prefer Supabase SQL editor): [schema.sql](file:///c:/Users/mda95/Desktop/vigility_assignment/server/scripts/schema.sql)

Tables:

- `users`: `id`, `username` (unique), `password` (bcrypt hash), `age`, `gender` (enum: Male/Female/Other)
- `feature_clicks`: `id`, `user_id`, `feature_name`, `timestamp` (default now)

Prisma commands used in this repo:

- Generate client: `cd server && npm run prisma:generate`
- Sync schema to DB: `cd server && npm run db:push`

## Environment Variables

Backend (`server/.env`):

- `DATABASE_URL` (Supabase Postgres connection string)
- `JWT_SECRET` (strong random secret)
- `PORT` (default: 4000)
- `CLIENT_ORIGIN` (default: http://localhost:5173)
- `JWT_EXPIRES_IN` (default: 7d)
- `COOKIE_NAME` (default: auth_token)
- `COOKIE_SECURE` (true in production when using HTTPS)
- `PG_SSL_DISABLE` (set `true` only if your Postgres does not support SSL)

Frontend (`client/.env`):

- `VITE_API_BASE_URL` (default: http://localhost:4000)

## Local Setup

1. Install dependencies:

```bash
cd server
npm i
cd ../client
npm i
```

2. Create DB tables (pick one):

- Recommended (Prisma):

```bash
cd server
npm run prisma:generate
npm run db:push
```

- Alternative (Supabase SQL editor):
  - Paste and run [schema.sql](file:///c:/Users/mda95/Desktop/vigility_assignment/server/scripts/schema.sql)

3. Seed data:

```bash
cd server
npm run seed
```

This inserts 15 users and 220 feature clicks spread across ~3 weeks via [seed.js](file:///c:/Users/mda95/Desktop/vigility_assignment/server/scripts/seed.js).

- Seeded users: `user1` → `user15`
- Password (all users): `Password123!`

4. Run the apps:

```bash
cd server
npm run dev
```

```bash
cd client
npm run dev
```

## API Documentation

Auth:

- `POST /api/auth/register`
  - Body: `{ "username": string, "password": string, "age": number, "gender": "Male"|"Female"|"Other" }`
  - Sets JWT cookie
- `POST /api/auth/login`
  - Body: `{ "username": string, "password": string }`
  - Sets JWT cookie
- `POST /api/auth/logout`
  - Clears cookie
- `GET /api/auth/me`
  - Protected
  - Returns current user

Tracking:

- `POST /api/track`
  - Protected
  - Body: `{ "feature_name": string }`
  - Persists an interaction in `feature_clicks`

Analytics:

- `GET /api/analytics`
  - Protected
  - Query params:
    - `startDate` (ISO date/time)
    - `endDate` (ISO date/time)
    - `ageGroup` (`<18`, `18-40`, `>40`)
    - `gender` (`Male`, `Female`, `Other`)
    - `featureName` (string, optional)
  - Response:
    - `barChart`: `[{ feature_name, count }]`
    - `lineChart`: `[{ date, count }]` (grouped day-wise)

## Tracking System (How the Dashboard Tracks Itself)

The frontend always calls `POST /api/track` for major interactions:

- Date range picker: `date_picker`
- Age filter: `filter_age`
- Gender filter: `filter_gender`
- Bar chart clicks: `chart_bar`
- Page view: `dashboard_view`

Filter values are persisted in browser cookies:

- `dashboard_filters`
- `selected_feature`

## Short Essay: Scaling to 1 Million Write-Events / Minute

If the system needed to handle ~1,000,000 write-events per minute, I would decouple ingestion from storage by moving the write path from “HTTP request → direct Postgres insert” to “HTTP request → append-only event stream”. The API would authenticate and validate then publish events to a queue/stream (Kafka/Pulsar/Kinesis), and horizontally scaled consumers would batch writes (multi-row inserts/COPY) into time-partitioned tables; analytics reads would come from pre-aggregations (materialized views or an OLAP store like ClickHouse) and cache hot aggregates in Redis. This reduces DB write pressure, enables backpressure, and scales independently across API, queue, and consumers while keeping durability and observability.
