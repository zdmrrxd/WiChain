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

## Commands

```bash
npm.cmd run dev
npm.cmd run build
npm.cmd test
npm.cmd run prisma:migrate
```

## API

The API is mounted under `/api/v1`.

Implemented routes:

```http
GET /api/v1/health
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/refresh
GET /api/v1/auth/me
```

`GET /api/v1/auth/me` requires:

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
