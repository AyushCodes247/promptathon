# Elderly Assistance Platform — Backend

A secure, role-based backend for an Elderly Assistance Platform that connects elderly people requiring everyday, non-medical assistance with verified volunteers, while enabling authorized caregivers to supervise assistance requests and volunteer assignments.

The backend is built using Node.js, Express.js, TypeScript, PostgreSQL, Drizzle ORM, and Redis.

---

## Table of Contents

- [Overview](#overview)
- [Core Objectives](#core-objectives)
- [User Roles](#user-roles)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Database Design](#database-design)
- [API Domains](#api-domains)
- [Authentication and Authorization](#authentication-and-authorization)
- [Assignment Workflows](#assignment-workflows)
- [Security](#security)
- [Caching Strategy](#caching-strategy)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Migrations](#database-migrations)
- [Running the Application](#running-the-application)
- [Docker Deployment](#docker-deployment)
- [Development Guidelines](#development-guidelines)
- [Project Status](#project-status)
- [Future Scope](#future-scope)

---

## Overview

The Elderly Assistance Platform is designed to simplify access to everyday assistance for elderly individuals.

Elderly users can create assistance requests, connect with caregivers, and receive help from verified volunteers.

Caregivers provide an additional layer of oversight by approving caregiver relationships, authorizing assistance requests, reviewing volunteer claims, and directly assigning volunteers.

Volunteers can discover available assistance requests, claim opportunities, accept caregiver-initiated assignments, and complete approved tasks.

The backend follows a modular monolith architecture, keeping business domains logically separated while maintaining a single deployable application.

### Core Objectives

- Provide secure authentication and role-based access.
- Allow elderly users to request everyday assistance.
- Establish consent-based caregiver relationships.
- Enable caregiver supervision and authorization.
- Connect approved requests with verified volunteers.
- Prevent multiple active volunteer assignments for one request.
- Protect sensitive personal information.
- Maintain reliable and consistent database state.

---

## User Roles

The platform supports three user roles.

| Role      | Responsibilities                                                                        |
| --------- | --------------------------------------------------------------------------------------- |
| Elderly   | Create assistance requests, manage caregiver relationships, view request progress       |
| Caregiver | Approve caregiver links, supervise requests, approve claims, directly assign volunteers |
| Volunteer | View available requests, claim requests, accept assignments, complete tasks             |

### Volunteer Verification

Volunteers must have a verified profile before accessing volunteer-specific operations.

Newly registered accounts are not automatically verified.

Verification status is controlled by the backend and must not be accepted from public registration input.

---

## Features

### 1. Authentication

- User registration and login.
- JWT-based authentication.
- Short-lived access tokens.
- Refresh-token authentication using HttpOnly cookies.
- Argon2id password hashing.
- Authenticated user profile retrieval.
- Logout and refresh-token invalidation.

### 2. Care Links

- Elderly-initiated caregiver connection requests.
- Pending caregiver relationship approvals.
- Caregiver approval of relationship requests.
- Relationship listing.
- Relationship removal by either participant.
- Authorization based on approved relationships.
- Redis caching and mutation-based invalidation.

### 3. Assistance Requests

- Elderly users can create assistance requests.
- Elderly users can view their own requests.
- Authorized caregivers can view linked elderly users' requests.
- Caregivers can approve requests.
- Elderly users can cancel pending requests.
- Request status tracking.
- Private-address protection.

### 4. Volunteer Assignments

Supports two assignment workflows.

**Volunteer-initiated claims**

- Verified volunteers can discover available requests.
- Volunteers can claim approved requests.
- Claims require caregiver approval.
- Caregivers can approve or reject claims.

**Caregiver-initiated assignments**

- Caregivers can select verified volunteers.
- Direct assignments require volunteer acceptance.
- Volunteers can accept or decline assignments.

**Assignment completion**

- Only the assigned volunteer can complete an approved assignment.
- Completing an assignment also updates its associated request.
- Both updates are performed transactionally.

**Reassignment**

- Rejected and cancelled assignments remain in the database.
- Requests can be reassigned after rejection or cancellation.
- Only one active assignment can exist for a request.

---

## Technology Stack

| Category            | Technology  |
| ------------------- | ----------- |
| Runtime             | Node.js     |
| Language            | TypeScript  |
| Framework           | Express.js  |
| Package Manager     | pnpm        |
| Database            | PostgreSQL  |
| ORM                 | Drizzle ORM |
| Database Migrations | Drizzle Kit |
| Cache               | Redis       |
| Redis Client        | ioredis     |
| Validation          | Zod         |
| Authentication      | JWT         |
| Password Hashing    | Argon2id    |
| Security Headers    | Helmet      |
| Logging             | Pino        |
| Deployment          | Docker      |
| Hosting             | Render      |

---

## Architecture

The backend follows a **Modular Monolith Architecture**.

Instead of separating business domains into independent services, all domains operate within one backend application.

Each domain has clearly defined responsibilities and communicates through service-layer functions.

### Architecture Principles

- Modular domain separation.
- Separation of controllers and business logic.
- PostgreSQL as the primary source of truth.
- Redis for caching and performance.
- Strong TypeScript typing.
- Reusable middleware.
- Centralized error handling.
- Database-level consistency constraints.
- Explicit authorization checks.

### Request Lifecycle

```text
Client
  |
  v
Express Router
  |
  v
Authentication Middleware
  |
  v
Validation Middleware
  |
  v
Controller
  |
  v
Service Layer
  |
  +------> Redis (when applicable)
  |
  v
Drizzle ORM
  |
  v
PostgreSQL
  |
  v
Response
```

### Domain Separation

| Domain                | Responsibility                                   |
| --------------------- | ------------------------------------------------ |
| Authentication        | Identity, login, tokens, account security        |
| Care Links            | Elderly-caregiver authorization relationships    |
| Assistance Requests   | Request creation, approval, cancellation         |
| Volunteer Assignments | Volunteer claims, direct assignments, completion |

---

## Project Structure

```text
backend/
├── drizzle/
│
├── src/
│   ├── configs/
│   │   ├── env.config.ts
│   │   ├── rateLimit.config.ts
│   │   └── redis.config.ts
│   │
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── care-links.controller.ts
│   │   ├── requests.controller.ts
│   │   └── assignments.controller.ts
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   ├── rateLimit.middleware.ts
│   │   └── validate.middleware.ts
│   │
│   ├── routes/
│   │   ├── auth/
│   │   ├── care-links/
│   │   ├── requests/
│   │   ├── assignments/
│   │   └── index.route.ts
│   │
│   ├── schemas/
│   │   ├── schema.ts
│   │   ├── profiles.schema.ts
│   │   ├── care-links.schema.ts
│   │   ├── requests.schema.ts
│   │   └── assignments.schema.ts
│   │
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── care-links.service.ts
│   │   ├── requests.service.ts
│   │   └── assignments.service.ts
│   │
│   ├── types/
│   │   └── express.d.ts
│   │
│   ├── utils/
│   │   ├── auth.util.ts
│   │   ├── general.util.ts
│   │   └── rateLimiters.util.ts
│   │
│   ├── validators/
│   │   ├── auth.validator.ts
│   │   ├── care-links.validator.ts
│   │   ├── requests.validator.ts
│   │   └── assignments.validator.ts
│   │
│   ├── app.ts
│   ├── index.ts
│   └── server.ts
│
├── drizzle.config.ts
├── tsconfig.json
├── package.json
├── pnpm-lock.yaml
├── Dockerfile
└── .env.example
```

The structure may include additional supporting files as implementation evolves.

---

## Database Design

The backend uses PostgreSQL with Drizzle ORM.

The primary database consists of four tables.

### 1. Profiles

Stores user identity and authentication information.

| Column        | Type         | Description                   |
| ------------- | ------------ | ----------------------------- |
| id            | UUID         | Primary key                   |
| name          | VARCHAR(120) | User name                     |
| email         | VARCHAR(255) | Unique email                  |
| password_hash | VARCHAR(255) | Argon2id password hash        |
| role          | ENUM         | elderly, caregiver, volunteer |
| verified      | BOOLEAN      | Volunteer verification status |
| created_at    | TIMESTAMPTZ  | Creation timestamp            |
| updated_at    | TIMESTAMPTZ  | Last update timestamp         |

### 2. Care Links

Stores relationships between elderly users and caregivers.

| Column       | Type        | Description                  |
| ------------ | ----------- | ---------------------------- |
| elder_id     | UUID        | Elderly profile reference    |
| caregiver_id | UUID        | Caregiver profile reference  |
| approved     | BOOLEAN     | Relationship approval status |
| created_at   | TIMESTAMPTZ | Creation timestamp           |

Uses a composite primary key:

```text
(elder_id, caregiver_id)
```

### 3. Requests

Stores assistance requests created by elderly users.

| Column          | Type         | Description                 |
| --------------- | ------------ | --------------------------- |
| id              | UUID         | Primary key                 |
| elder_id        | UUID         | Request owner               |
| task_type       | VARCHAR(80)  | Assistance category         |
| area            | VARCHAR(160) | General location            |
| private_address | TEXT         | Private destination address |
| status          | ENUM         | Request lifecycle status    |
| approved_by     | UUID         | Approving caregiver         |
| approved_at     | TIMESTAMPTZ  | Approval timestamp          |
| created_at      | TIMESTAMPTZ  | Creation timestamp          |
| updated_at      | TIMESTAMPTZ  | Last update timestamp       |

Request statuses:

```text
pending
approved
cancelled
completed
```

### 4. Assignments

Stores current and historical volunteer assignments.

| Column          | Type        | Description                               |
| --------------- | ----------- | ----------------------------------------- |
| request_id      | UUID        | Assistance request reference              |
| volunteer_id    | UUID        | Assigned volunteer                        |
| assignment_type | ENUM        | volunteer_claim or caregiver_direct       |
| status          | ENUM        | Assignment lifecycle status               |
| assigned_by     | UUID        | Caregiver who initiated direct assignment |
| approved_by     | UUID        | Caregiver who approved a claim            |
| created_at      | TIMESTAMPTZ | Creation timestamp                        |
| updated_at      | TIMESTAMPTZ | Last update timestamp                     |

Assignment statuses:

```text
pending_caregiver_approval
pending_volunteer_acceptance
approved
rejected
cancelled
completed
```

The composite primary key is:

```text
(request_id, volunteer_id)
```

### One Active Assignment Constraint

Only one active assignment can exist per request.

Active statuses:

```text
pending_caregiver_approval
pending_volunteer_acceptance
approved
```

PostgreSQL partial unique index:

```sql
CREATE UNIQUE INDEX assignments_one_active_per_request
ON assignments (request_id)
WHERE status IN (
  'pending_caregiver_approval',
  'pending_volunteer_acceptance',
  'approved'
);
```

This protects against concurrent volunteer claims and caregiver assignments.

Rejected, cancelled, and completed records are retained as historical records.

---

## API Domains

The backend exposes the following API domains.

Base URL:

```text
/api/v1
```

The exact production base URL is configured through deployment settings.

### Authentication

Base path:

```text
/auth
```

| Method | Endpoint         | Description               |
| ------ | ---------------- | ------------------------- |
| POST   | `/auth/register` | Register a user           |
| POST   | `/auth/login`    | Authenticate a user       |
| POST   | `/auth/refresh`  | Refresh access token      |
| GET    | `/auth/me`       | Get authenticated profile |
| POST   | `/auth/logout`   | Logout                    |

### Care Links

Base path:

```text
/care-links
```

| Method | Endpoint                       | Description                     |
| ------ | ------------------------------ | ------------------------------- |
| POST   | `/care-links/`                 | Initiate caregiver relationship |
| GET    | `/care-links/`                 | Retrieve own relationships      |
| PATCH  | `/care-links/:elderId/approve` | Approve caregiver relationship  |
| DELETE | `/care-links/:otherUserId`     | Remove relationship             |

### Assistance Requests

Base path:

```text
/requests
```

| Method | Endpoint                       | Description                  |
| ------ | ------------------------------ | ---------------------------- |
| POST   | `/requests`                    | Create assistance request    |
| GET    | `/requests`                    | Retrieve authorized requests |
| PATCH  | `/requests/:requestId/approve` | Approve request              |
| PATCH  | `/requests/:requestId/cancel`  | Cancel pending request       |

### Volunteer Assignments

Base path:

```text
/assignments
```

| Method | Endpoint                                        | Description                            |
| ------ | ----------------------------------------------- | -------------------------------------- |
| GET    | `/assignments/available`                        | Get available requests                 |
| POST   | `/assignments/claim/:requestId`                 | Claim request                          |
| POST   | `/assignments/direct`                           | Directly assign volunteer              |
| PATCH  | `/assignments/:requestId/:volunteerId/approve`  | Approve volunteer claim                |
| PATCH  | `/assignments/:requestId/:volunteerId/reject`   | Reject volunteer claim                 |
| PATCH  | `/assignments/:requestId/:volunteerId/accept`   | Accept direct assignment               |
| PATCH  | `/assignments/:requestId/:volunteerId/decline`  | Decline direct assignment              |
| PATCH  | `/assignments/:requestId/:volunteerId/complete` | Complete assignment                    |
| GET    | `/assignments`                                  | Retrieve own or authorized assignments |

For detailed request and response structures, refer to [API_REFERENCE.md](./API_REFERENCE.md).

---

## Authentication and Authorization

### Authentication

The backend uses JWT authentication.

| Token         | Expiration |
| ------------- | ---------- |
| Access token  | 20 minutes |
| Refresh token | 7 days     |

Password hashing uses Argon2id.

Refresh tokens are delivered using HttpOnly cookies.

Authenticated requests use:

```http
Authorization: Bearer <access_token>
```

### Authorization

Role-based authorization is enforced by backend middleware and service-layer business rules.

Important restrictions:

- Only elderly users can create assistance requests.
- Only elderly users can initiate caregiver links.
- Only the intended caregiver can approve a care link.
- Caregivers require approved care links to access elderly users' requests.
- Only authorized caregivers can approve requests or volunteer claims.
- Volunteers must be verified to access volunteer operations.
- Only the assigned volunteer can accept, decline, or complete their assignment.
- Volunteers cannot access private addresses through available-request listings.

---

## Assignment Workflows

### Workflow 1: Volunteer Claim

```text
Elderly creates request
          |
          v
Caregiver approves request
          |
          v
Request becomes available
          |
          v
Verified volunteer claims request
          |
          v
Pending caregiver approval
          |
          +------------------+
          |                  |
          v                  v
       Approved           Rejected
          |                  |
          v                  v
    Volunteer can       Request becomes
    complete task       available for
                        reassignment
```

### Workflow 2: Caregiver Direct Assignment

```text
Elderly creates request
          |
          v
Caregiver approves request
          |
          v
Caregiver selects verified volunteer
          |
          v
Pending volunteer acceptance
          |
          +-------------------+
          |                   |
          v                   v
       Accepted            Declined
          |                   |
          v                   v
       Approved            Rejected
          |
          v
    Volunteer completes task
```

### Completion

When an approved assignment is completed:

- Assignment status changes to `completed`.
- Associated request status changes to `completed`.
- Both updates happen within a single database transaction.

---

## Security

Security is implemented at multiple layers.

### Authentication Security

- Argon2id password hashing.
- JWT signature verification.
- Access-token expiration.
- HttpOnly refresh-token cookies.
- Configurable issuer and audience.

### Application Security

- Helmet security headers.
- Configurable CORS.
- Rate limiting.
- Zod request validation.
- Centralized error handling.
- Typed Express middleware.
- Safe API responses.

### Data Security

- Private addresses are protected.
- Caregiver authorization is relationship-based.
- Volunteers cannot access unrelated private information.
- Database operations use Drizzle ORM.
- Secrets are provided through environment variables.
- Database constraints protect assignment consistency.

---

## Caching Strategy

Redis is used as a performance layer.

It does not replace PostgreSQL.

### Care Links

| Property     | Value                                          |
| ------------ | ---------------------------------------------- |
| TTL          | 5 minutes                                      |
| Cached data  | Authenticated user's care links                |
| Invalidation | Both participants after relationship mutations |

### Assistance Requests

| Property     | Value                                        |
| ------------ | -------------------------------------------- |
| TTL          | 5 minutes                                    |
| Cached data  | Elderly user's own request list              |
| Invalidation | Request creation, approval, and cancellation |

Caregiver authorization must always reflect the current approved care-link relationship.

Cache invalidation must happen after successful database mutations.

Redis outages should not cause critical database operations to fail when those operations can safely proceed without caching.

---

## Getting Started

### Prerequisites

Install the following:

- Node.js
- pnpm
- PostgreSQL
- Redis
- Git
- Docker (optional for local containerized development)

### 1. Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd <YOUR_REPOSITORY_DIRECTORY>
```

### 2. Navigate to the backend

```bash
cd backend
```

### 3. Install dependencies

```bash
pnpm install
```

### 4. Configure environment variables

Create a `.env` file:

```bash
cp .env.example .env
```

Update the variables with your local PostgreSQL, Redis, and JWT configuration.

### 5. Configure PostgreSQL

Create a PostgreSQL database.

Example:

```sql
CREATE DATABASE elderly_assistance;
```

Update `DATABASE_URL` in `.env`.

### 6. Configure Redis

Start your local Redis server or provide a valid Redis connection URL.

Update `REDIS_URL` in `.env`.

### 7. Apply database migrations

Use the configured Drizzle migration workflow.

```bash
pnpm exec drizzle-kit migrate
```

### 8. Start the development server

```bash
pnpm dev
```

The application will run on the configured `PORT`.

---

## Environment Variables

Create `.env.example` with the following variables:

```env
NODE_ENV=development
PORT=4000

DATABASE_URL=

REDIS_URL=

JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=

JWT_ISSUER=
JWT_AUDIENCE=

FRONTEND_URL=
```

### Variable descriptions

| Variable           | Description                  |
| ------------------ | ---------------------------- |
| NODE_ENV           | Application environment      |
| PORT               | HTTP server port             |
| DATABASE_URL       | PostgreSQL connection string |
| REDIS_URL          | Redis connection string      |
| JWT_ACCESS_SECRET  | Access-token signing secret  |
| JWT_REFRESH_SECRET | Refresh-token signing secret |
| JWT_ISSUER         | JWT issuer                   |
| JWT_AUDIENCE       | JWT audience                 |
| FRONTEND_URL       | Allowed frontend origin      |

Never commit `.env` or production secrets.

---

## Database Migrations

The project uses Drizzle Kit.

### Generate migration

```bash
pnpm exec drizzle-kit generate
```

### Apply migration

```bash
pnpm exec drizzle-kit migrate
```

### Inspect database schema

```bash
pnpm exec drizzle-kit studio
```

Review migration SQL before applying changes to production.

The partial unique index on active assignments must be present in the database.

---

## Running the Application

### Development

```bash
pnpm dev
```

### TypeScript compilation check

```bash
pnpm exec tsc --project ./tsconfig.json --noEmit
```

### Production build

Use the build script configured in `package.json`.

### Production start

Use the production start script configured in `package.json`.

---

## Docker Deployment

The backend is prepared for Docker-based deployment.

Build the image:

```bash
docker build -t elderly-assistance-backend .
```

Run the container:

```bash
docker run --env-file .env -p 4000:4000 elderly-assistance-backend
```

Configure the required environment variables and database connectivity for the deployment environment.

### Render Deployment

The backend can be deployed on Render using Docker.

Deployment requirements:

1. Connect the repository.
2. Configure Docker deployment.
3. Provide PostgreSQL connection details.
4. Provide Redis connection details.
5. Configure JWT secrets.
6. Configure frontend CORS origin.
7. Ensure database SSL/TLS requirements are satisfied.
8. Configure the application port.
9. Deploy the application.

Do not hardcode deployment URLs or credentials.

---

## Development Guidelines

The following guidelines should be followed when extending the backend.

### Architecture

- Keep domains modular.
- Keep controllers thin.
- Put business logic in services.
- Keep database schemas separate.
- Use shared middleware where appropriate.

### TypeScript

- Maintain strict typing.
- Avoid unnecessary `any`.
- Use explicit controller types.
- Narrow Express route parameters safely.
- Keep aliases consistent with `tsconfig.json`.

### Database

- Use Drizzle ORM for database access.
- Use migrations for schema changes.
- Preserve referential integrity.
- Use transactions for atomic operations.
- Preserve historical assignments.
- Enforce one active assignment per request.

### Security

- Validate every incoming request.
- Enforce permissions on the backend.
- Protect private addresses.
- Never expose password hashes.
- Never trust frontend-supplied roles.
- Never allow users to bypass volunteer verification.

### Caching

- Use Redis only where caching is useful.
- Invalidate cached data after mutations.
- Never let stale authorization data grant access.

---

## Project Status

### Backend Implementation

| Domain                         | Status   |
| ------------------------------ | -------- |
| Authentication                 | Complete |
| Care Links                     | Complete |
| Assistance Requests            | Complete |
| Volunteer Assignments          | Complete |
| Database schemas               | Complete |
| Database migrations            | Complete |
| Backend TypeScript compilation | Passing  |

The backend implementation is complete and ready for frontend integration.

Full end-to-end workflow verification is planned as part of frontend integration. Do not interpret implementation completion or successful TypeScript compilation as proof that every end-to-end scenario has already been tested.

---

## Future Scope

Potential future enhancements include:

- Notification system.
- Real-time assignment updates.
- Volunteer ratings and feedback.
- Advanced volunteer verification workflows.
- Recurring assistance requests.
- Audit logging.
- Reporting and analytics.
- Additional accessibility features.

These are potential future extensions, not features included in the current backend scope.

---

## Documentation

| Document             | Description                                            |
| -------------------- | ------------------------------------------------------ |
| `README.md`          | Project overview, setup, architecture, and deployment  |
| `API_REFERENCE.md`   | API endpoints, request structures, and authorization   |
| `DATABASE_SCHEMA.md` | Database tables, relationships, enums, and constraints |

---

## License

Specify the project's license here.

---

**Built to make everyday assistance more accessible, organized, and secure for elderly individuals.**
