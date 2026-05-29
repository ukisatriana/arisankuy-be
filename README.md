# ArisanKuy Backend

<p align="center">
  <img src="https://nestjs.com/img/logo-small.svg" width="80" alt="NestJS" />
</p>

<p align="center">
  Backend API for <strong>ArisanKuy</strong> — a digital arisan (rotating savings & credit) management platform built with NestJS, Prisma, PostgreSQL, and MinIO.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/NestJS-v11-E0234E?logo=nestjs" alt="NestJS" />
  <img src="https://img.shields.io/badge/Prisma-5.22-2D3748?logo=prisma" alt="Prisma" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/MinIO-latest-C72E49?logo=minio" alt="MinIO" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript" alt="TypeScript" />
</p>

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [API Endpoints](#api-endpoints)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment Variables](#environment-variables)
  - [Running Locally](#running-locally)
  - [Running with Docker](#running-with-docker)
- [Database Migrations & Seeding](#database-migrations--seeding)
- [Testing](#testing)
- [API Documentation](#api-documentation)

---

## Overview

ArisanKuy is a platform to manage traditional Indonesian *arisan* (rotating savings groups) digitally. Group admins can create and manage arisan groups, track member payments, run lottery draws, and send real-time notifications — all through a RESTful API.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [NestJS](https://nestjs.com) v11 |
| Language | TypeScript 5 |
| ORM | [Prisma](https://www.prisma.io) 5.22 |
| Database | PostgreSQL 16 |
| Object Storage | [MinIO](https://min.io) |
| Auth | JWT (access + refresh token) + OTP |
| Real-time | WebSocket (Socket.IO via `@nestjs/websockets`) |
| Validation | `class-validator` / `class-transformer` |
| API Docs | Swagger / OpenAPI (`@nestjs/swagger`) |
| Rate Limiting | `@nestjs/throttler` |
| Containerisation | Docker + Docker Compose |

---

## Features

- **Authentication** — Register, login, logout, JWT refresh token rotation, OTP verification
- **User Management** — Profile update, avatar upload, reputation score
- **Group Management** — Create & manage arisan groups (cash or goods), weekly or monthly frequency
- **Member Management** — Join requests, approval/rejection, member listing
- **Payments** — Record & track member payments with proof-of-payment upload, period-based tracking
- **Lottery / Draw** — Fair random lottery draw per period with winner history
- **Notifications** — In-app notifications with real-time delivery via WebSocket
- **File Storage** — Profile avatar & payment proof upload to MinIO
- **Admin Panel** — Admin-only routes for user & group management
- **Global Response Format** — Consistent JSON envelope on every response
- **Rate Limiting** — Throttle guard to prevent abuse

---

## Project Structure

```
src/
├── common/
│   ├── decorators/        # @CurrentUser, @Public, @Roles
│   ├── dto/               # Shared DTOs (pagination)
│   ├── filters/           # GlobalExceptionFilter
│   ├── guards/            # JwtAuthGuard, RolesGuard
│   ├── interceptors/      # ResponseTransformInterceptor
│   └── utils/             # ApiResponse helper
├── config/                # App, JWT, MinIO configuration
├── modules/
│   ├── admin/             # Admin management routes
│   ├── auth/              # Authentication & OTP
│   ├── events/            # WebSocket gateway
│   ├── groups/            # Groups & members
│   ├── lotteries/         # Lottery draw
│   ├── notifications/     # Notification CRUD
│   ├── payments/          # Payment tracking
│   ├── storage/           # MinIO service
│   └── users/             # User profile
└── prisma/                # PrismaModule & PrismaService
prisma/
├── schema.prisma          # Database schema
├── seed.ts                # Seed script
└── migrations/            # Prisma migration history
```

---

## Database Schema

```
User ──< GroupMember >── Group
User ──< Payment    >── Group
User ──< Lottery    >── Group
User ──< Notification
User ──< OtpCode
User ──< RefreshToken
```

**Enums:**

| Enum | Values |
|---|---|
| `UserRole` | `USER`, `ADMIN` |
| `UserStatus` | `ACTIVE`, `BANNED`, `PENDING` |
| `GroupType` | `ARISAN_UANG`, `ARISAN_BARANG` |
| `GroupFrequency` | `WEEKLY`, `MONTHLY` |
| `MemberStatus` | `ACTIVE`, `PENDING`, `LEFT` |
| `PaymentStatus` | `PENDING`, `PAID`, `OVERDUE` |

---

## API Endpoints

Base URL: `http://localhost:3000/api/v1`

| Tag | Method | Path | Description |
|---|---|---|---|
| **Auth** | POST | `/auth/register` | Register new user |
| | POST | `/auth/login` | Login |
| | POST | `/auth/refresh` | Refresh access token |
| | POST | `/auth/logout` | Logout (revoke token) |
| | POST | `/auth/send-otp` | Send OTP to phone |
| | POST | `/auth/verify-otp` | Verify OTP code |
| **Users** | GET | `/users/me` | Get own profile |
| | PATCH | `/users/me` | Update own profile |
| **Groups** | POST | `/groups` | Create a new group |
| | GET | `/groups` | List all active groups |
| | GET | `/groups/:id` | Get group by ID |
| | PATCH | `/groups/:id` | Update group (admin) |
| | DELETE | `/groups/:id` | Deactivate group (admin) |
| | GET | `/groups/:id/members` | List group members |
| **Payments** | POST | `/payments` | Record a payment |
| | GET | `/payments` | List payments |
| | PATCH | `/payments/:id` | Update payment status |
| **Lotteries** | POST | `/lotteries/draw` | Run lottery draw |
| | GET | `/lotteries` | List lottery history |
| **Notifications** | GET | `/notifications` | List notifications |
| | PATCH | `/notifications/:id/read` | Mark as read |
| **Admin** | GET | `/admin/users` | List all users |
| | PATCH | `/admin/users/:id/status` | Ban/activate user |

> All endpoints (except `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/verify-otp`) require a `Bearer` JWT token.

---

## Getting Started

### Prerequisites

- Node.js >= 20
- npm >= 10
- Docker & Docker Compose (for containerised setup)
- A running PostgreSQL instance (or use Docker Compose)
- A running MinIO instance (or use Docker Compose)

### Environment Variables

Create a `.env` file in the project root:

```env
# App
PORT=3000
NODE_ENV=development
CORS_ORIGINS=http://localhost:3000

# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/arisankuy

# JWT
JWT_SECRET=your-super-secret-key
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-refresh-secret-key
JWT_REFRESH_EXPIRES_IN=7d

# MinIO
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=arisankuy
```

### Running Locally

```bash
# Install dependencies
npm install

# Apply database migrations
npx prisma migrate deploy

# Generate Prisma client
npx prisma generate

# Seed the database
npm run seed

# Start in development mode (watch)
npm run start:dev

# Start in production mode
npm run start:prod
```

### Running with Docker

```bash
# Start all services (API + PostgreSQL + MinIO)
docker compose up -d

# View logs
docker compose logs -f api

# Stop all services
docker compose down
```

Docker Compose starts:
- **API** on `http://localhost:3000`
- **PostgreSQL** on `localhost:5432`
- **MinIO API** on `http://localhost:9000`
- **MinIO Console** on `http://localhost:9001`

---

## Database Migrations & Seeding

```bash
# Create a new migration
npx prisma migrate dev --name <migration-name>

# Apply migrations (production)
npx prisma migrate deploy

# Reset database (dev only)
npx prisma migrate reset

# Seed database
npm run seed

# Open Prisma Studio
npx prisma studio
```

---

## Testing

```bash
# Unit tests
npm run test

# Unit tests in watch mode
npm run test:watch

# e2e tests
npm run test:e2e

# Test coverage
npm run test:cov
```

---

## API Documentation

Interactive Swagger UI is available in non-production environments:

```
http://localhost:3000/docs
```

All endpoints are documented with request/response schemas, authentication requirements, and example payloads.
