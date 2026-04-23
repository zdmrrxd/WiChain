# DePIN Wi-Fi Marketplace Backend

TypeScript Express API for the DePIN-style neighborhood Wi-Fi marketplace.

## Stack

- Node.js + TypeScript
- Express.js
- PostgreSQL + Prisma ORM
- JWT authentication
- Ethers.js for Monad Testnet payment verification
- Vitest + Supertest

## Setup

```bash
npm.cmd install
copy .env.example .env
npm.cmd run prisma:generate
```

Update `.env` with real database, JWT, Monad RPC, contract, and wallet values before running migrations or the API.

Minimum local environment:

- Node.js 20+
- PostgreSQL 14+
- A database matching `DATABASE_URL`, for example `depin_wifi_marketplace`
- Monad Testnet RPC and payment contract values for live payment verification

Create a local database with `psql`:

```bash
createdb depin_wifi_marketplace
```

Then run migrations and seed demo data:

```bash
npm.cmd run prisma:migrate
npm.cmd run prisma:seed
```

Demo accounts created by the seed script:

```text
user@demo.local / Password123!
owner@demo.local / Password123!
admin@demo.local / Password123!
```

## Commands

```bash
npm.cmd run dev
npm.cmd run build
npm.cmd test
npm.cmd run prisma:migrate
npm.cmd run prisma:deploy
npm.cmd run prisma:seed
npm.cmd run db:reset
```

## API

The API is mounted under `/api/v1`.

Swagger UI is available at:

```http
GET /docs
GET /docs/openapi.json
```

Implemented routes:

```http
GET /api/v1/health
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/refresh
GET /api/v1/auth/me
POST /api/v1/wallet/connect
GET /api/v1/hotspots
GET /api/v1/hotspots/:id
GET /api/v1/hotspots/:id/packages
POST /api/v1/hotspots
PATCH /api/v1/hotspots/:id
DELETE /api/v1/hotspots/:id
POST /api/v1/packages
PATCH /api/v1/packages/:id
POST /api/v1/payments/prepare
POST /api/v1/payments/verify
POST /api/v1/sessions/start
POST /api/v1/sessions/end
GET /api/v1/sessions/active
POST /api/v1/ratings
GET /api/v1/ratings
GET /api/v1/analytics/owner
GET /api/v1/admin/users
GET /api/v1/admin/hotspots
```

Protected routes require:

```http
Authorization: Bearer <accessToken>
```

Health response:

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "uptimeSeconds": 1,
    "timestamp": "2026-04-23T00:00:00.000Z"
  }
}
```

## Architecture

Source follows the project contract's layered backend structure:

- `src/presentation`: routes, controllers, validation, middleware
- `src/application`: services and use cases
- `src/domain`: entities, enums, interfaces, business rules
- `src/infrastructure`: database, repositories, blockchain, config, logging
- `src/shared`: cross-cutting response and error helpers

## Current Backend Slice

Auth is implemented with:

- Zod request validation
- bcrypt password hashing
- JWT access and refresh tokens
- Prisma-backed user repository
- auth middleware for protected routes
- unit coverage for register, duplicate email, login, invalid credentials, refresh, and current-user lookup

Hotspot CRUD is implemented with:

- public list and detail
- pagination contract
- filters for search, city, price, speed, status, and location bounding
- owner/admin create, update, and archive delete rules
- rating average and review count in list/detail responses
- service coverage for listing, detail, create authorization, update ownership, and archive behavior

Packages are implemented with:

- public active package listing by hotspot
- owner/admin package creation and updates
- archived-hotspot guardrails
- service coverage for listing, ownership checks, admin updates, and inactive toggles

Payments are implemented with:

- pending purchase creation for payment preparation
- Monad Testnet response metadata
- Ethers-backed blockchain verifier boundary
- tx hash duplicate prevention
- pending purchase confirmation and failed verification handling
- service coverage for prepare, verify, duplicate tx, inactive package, verifier failure, and missing pending payment

Sessions are implemented with:

- confirmed-purchase session start
- one-active-session-per-user enforcement
- hotspot availability checks
- active session lookup with remaining-time recalculation
- auto-expiration of stale active sessions
- active session ending

Ratings are implemented with:

- completed-session eligibility checks
- confirmed-purchase checks
- purchase/hotspot matching
- owner self-rating prevention
- one rating per purchase
- public paginated rating listing

Owner analytics are implemented with:

- owner-scoped hotspot count
- confirmed purchase revenue totals
- session count
- average rating
- revenue series by purchase date
- admin platform-wide access

Admin endpoints are implemented with:

- admin-only user listing
- admin-only hotspot listing
- pagination metadata

## Hackathon Scope

Current active scope is limited to:

- wallet connect
- migration and seed flow
- local setup docs
- Swagger/OpenAPI docs
- contract response compatibility for active endpoints

Deferred until after the hackathon:

- Docker Compose
- refresh token persistence/rotation
- advanced security hardening
- structured logging
- performance optimization for aggregate rating sorting
- non-critical integration tests
- production-only improvements
