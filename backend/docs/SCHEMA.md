# Elderly Assistance Platform — Database Schema

## 1. Overview

This document defines the PostgreSQL database structure for the Elderly Assistance Platform.

The database is designed around four primary domains:

1. Authentication and Profiles.
2. Care Links.
3. Assistance Requests.
4. Volunteer Assignments.

### Technology

- PostgreSQL
- Drizzle ORM
- TypeScript
- Drizzle Kit for migrations

PostgreSQL is the primary source of truth.

Redis is used separately for caching and must not replace persistent database records.

---

# 2. Entity Relationship Overview

The database contains four primary tables:

```text
profiles
   |
   |----------------------|
   |                      |
   v                      v
care_links              requests
                           |
                           |
                           v
                       assignments
                           |
                           |
                           v
                        profiles
```

More specifically:

- A profile can represent an elderly user, caregiver, or volunteer.
- A care link connects one elderly profile to one caregiver profile.
- An elderly user can create multiple assistance requests.
- An assistance request can have multiple historical assignment records.
- Each assignment references one volunteer.
- Only one assignment per request may be active at any given time.

---

# 3. Database Conventions

Use these conventions throughout the database:

| Convention            | Rule                           |
| --------------------- | ------------------------------ |
| Primary identifiers   | UUID                           |
| Primary keys          | Explicitly named               |
| Timestamps            | `TIMESTAMP WITH TIME ZONE`     |
| Creation timestamp    | `created_at`                   |
| Update timestamp      | `updated_at`                   |
| ORM                   | Drizzle ORM                    |
| Naming                | snake_case in PostgreSQL       |
| TypeScript properties | camelCase                      |
| Foreign keys          | Explicit references            |
| Business status       | PostgreSQL enums where defined |

Use `defaultRandom()` for UUID primary keys where applicable.

Use `defaultNow()` for creation timestamps.

---

# 4. Table: profiles

## Purpose

Stores the identity and authentication information of all platform users.

The platform uses a single profiles table for all three roles.

## Columns

| Column        | PostgreSQL Type | Constraints                 |
| ------------- | --------------- | --------------------------- |
| id            | UUID            | Primary key, default random |
| name          | VARCHAR(120)    | NOT NULL                    |
| email         | VARCHAR(255)    | NOT NULL, UNIQUE            |
| password_hash | VARCHAR(255)    | NOT NULL                    |
| role          | profile_role    | NOT NULL                    |
| verified      | BOOLEAN         | NOT NULL, DEFAULT false     |
| created_at    | TIMESTAMPTZ     | NOT NULL, DEFAULT now()     |
| updated_at    | TIMESTAMPTZ     | NOT NULL, DEFAULT now()     |

## Enum: profile_role

```sql
CREATE TYPE profile_role AS ENUM (
    'elderly',
    'caregiver',
    'volunteer'
);
```

## Constraints and indexes

```sql
CREATE UNIQUE INDEX profiles_email_unique
ON profiles (email);
```

## Relationships

- One elderly profile can have multiple care links.
- One caregiver profile can have multiple care links.
- One elderly profile can create multiple requests.
- A profile can be referenced as an assignment volunteer.
- A caregiver profile can be referenced as an assignment initiator or approver.

## Important rules

- Email must be unique.
- Passwords are stored as Argon2id hashes.
- New profiles default to `verified = false`.
- Public registration must not allow users to set their own verified status.
- Only verified volunteers can perform volunteer-specific assignment operations.

---

# 5. Table: care_links

## Purpose

Stores authorization relationships between elderly users and caregivers.

The relationship is initiated by the elderly user and requires caregiver approval.

## Columns

| Column       | PostgreSQL Type | Constraints              |
| ------------ | --------------- | ------------------------ |
| elder_id     | UUID            | NOT NULL, FK profiles.id |
| caregiver_id | UUID            | NOT NULL, FK profiles.id |
| approved     | BOOLEAN         | NOT NULL, DEFAULT false  |
| created_at   | TIMESTAMPTZ     | NOT NULL, DEFAULT now()  |

## Primary key

Composite primary key:

```sql
PRIMARY KEY (elder_id, caregiver_id)
```

## Foreign keys

```sql
FOREIGN KEY (elder_id)
REFERENCES profiles(id)
ON DELETE CASCADE;

FOREIGN KEY (caregiver_id)
REFERENCES profiles(id)
ON DELETE CASCADE;
```

## Indexes

```sql
CREATE INDEX care_links_caregiver_idx
ON care_links (caregiver_id);
```

## Relationship rules

### Elderly relationship creation

An elderly user initiates a care link.

Initial state:

```text
approved = false
```

### Caregiver approval

Only the caregiver referenced by `caregiver_id` may approve the relationship.

After approval:

```text
approved = true
```

### Access control

Only records with:

```sql
approved = true
```

grant caregiver access to the elderly user's protected information.

### Removal

Either participant may remove the relationship.

Deleting a relationship must immediately revoke the caregiver's authorization.

---

# 6. Table: requests

## Purpose

Stores non-medical assistance requests created by elderly users.

Each request belongs to one elderly profile.

## Enum: request_status

```sql
CREATE TYPE request_status AS ENUM (
    'pending',
    'approved',
    'cancelled',
    'completed'
);
```

## Columns

| Column          | PostgreSQL Type | Constraints                 |
| --------------- | --------------- | --------------------------- |
| id              | UUID            | Primary key, default random |
| elder_id        | UUID            | NOT NULL, FK profiles.id    |
| task_type       | VARCHAR(80)     | NOT NULL                    |
| area            | VARCHAR(160)    | NOT NULL                    |
| private_address | TEXT            | NOT NULL                    |
| status          | request_status  | NOT NULL, DEFAULT pending   |
| approved_by     | UUID            | Nullable, FK profiles.id    |
| approved_at     | TIMESTAMPTZ     | Nullable                    |
| created_at      | TIMESTAMPTZ     | NOT NULL, DEFAULT now()     |
| updated_at      | TIMESTAMPTZ     | NOT NULL, DEFAULT now()     |

## Foreign keys

### Elder owner

```sql
FOREIGN KEY (elder_id)
REFERENCES profiles(id)
ON DELETE RESTRICT;
```

### Approving caregiver

```sql
FOREIGN KEY (approved_by)
REFERENCES profiles(id)
ON DELETE SET NULL;
```

## Indexes

```sql
CREATE INDEX requests_elder_id_idx
ON requests (elder_id);

CREATE INDEX requests_status_idx
ON requests (status);

CREATE INDEX requests_created_at_idx
ON requests (created_at);

CREATE INDEX requests_approved_by_idx
ON requests (approved_by);
```

## Request lifecycle

```text
          Creation
             |
             v
          pending
             |
       Caregiver approves
             |
             v
          approved
             |
       Assignment completed
             |
             v
         completed
```

Cancellation:

```text
pending
   |
   | Elderly owner cancels
   v
cancelled
```

## Business constraints

1. Only elderly users can create requests.
2. A request must belong to its authenticated owner.
3. Only an authorized caregiver can approve a request.
4. Only the owner can cancel their pending request.
5. Caregivers must have approved care links.
6. Private addresses must not be exposed to volunteers.
7. Request completion must be synchronized with assignment completion.

---

# 7. Table: assignments

## Purpose

Stores volunteer assignments associated with assistance requests.

Supports two assignment workflows:

1. Volunteer-initiated claim.
2. Caregiver-initiated direct assignment.

Historical assignment records are retained.

A request can have multiple historical assignments but only one active assignment at a time.

## Enum: assignment_type

```sql
CREATE TYPE assignment_type AS ENUM (
    'volunteer_claim',
    'caregiver_direct'
);
```

## Enum: assignment_status

```sql
CREATE TYPE assignment_status AS ENUM (
    'pending_caregiver_approval',
    'pending_volunteer_acceptance',
    'approved',
    'rejected',
    'cancelled',
    'completed'
);
```

## Columns

| Column          | PostgreSQL Type   | Constraints              |
| --------------- | ----------------- | ------------------------ |
| request_id      | UUID              | NOT NULL, FK requests.id |
| volunteer_id    | UUID              | NOT NULL, FK profiles.id |
| assignment_type | assignment_type   | NOT NULL                 |
| status          | assignment_status | NOT NULL                 |
| assigned_by     | UUID              | Nullable, FK profiles.id |
| approved_by     | UUID              | Nullable, FK profiles.id |
| created_at      | TIMESTAMPTZ       | NOT NULL, DEFAULT now()  |
| updated_at      | TIMESTAMPTZ       | NOT NULL, DEFAULT now()  |

## Primary key

Composite primary key:

```sql
PRIMARY KEY (request_id, volunteer_id)
```

## Foreign keys

### Request

```sql
FOREIGN KEY (request_id)
REFERENCES requests(id)
ON DELETE CASCADE;
```

### Volunteer

```sql
FOREIGN KEY (volunteer_id)
REFERENCES profiles(id)
ON DELETE RESTRICT;
```

### Assignment initiator

```sql
FOREIGN KEY (assigned_by)
REFERENCES profiles(id)
ON DELETE RESTRICT;
```

### Assignment approver

```sql
FOREIGN KEY (approved_by)
REFERENCES profiles(id)
ON DELETE RESTRICT;
```

## Indexes

```sql
CREATE INDEX assignments_volunteer_id_idx
ON assignments (volunteer_id);

CREATE INDEX assignments_approved_by_idx
ON assignments (approved_by);

CREATE INDEX assignments_assigned_by_idx
ON assignments (assigned_by);

CREATE INDEX assignments_status_idx
ON assignments (status);

CREATE INDEX assignments_request_status_idx
ON assignments (request_id, status);
```

---

# 8. Critical Assignment Constraint — One Active Volunteer

## Requirement

A request must have only one active assignment at any given time.

The following statuses are active:

```text
pending_caregiver_approval
pending_volunteer_acceptance
approved
```

The following statuses are inactive:

```text
rejected
cancelled
completed
```

## Partial unique index

Create the following PostgreSQL index:

```sql
CREATE UNIQUE INDEX assignments_one_active_per_request
ON assignments (request_id)
WHERE status IN (
    'pending_caregiver_approval',
    'pending_volunteer_acceptance',
    'approved'
);
```

## Why this index is mandatory

A normal application-level check is insufficient.

Example:

1. Volunteer A checks whether a request is available.
2. Volunteer B checks the same request simultaneously.
3. Both observe that no active assignment exists.
4. Both attempt to insert assignments.

Without database-level protection, two active assignments could be created.

The partial unique index guarantees that PostgreSQL rejects the second active assignment.

Handle the unique constraint violation:

```text
23505
```

Return HTTP:

```text
409 Conflict
```

Do not expose the raw PostgreSQL error.

---

# 9. Assignment Workflows

## 9.1 Volunteer-Initiated Claim

The volunteer claims an approved request.

Initial assignment:

| Field           | Value                      |
| --------------- | -------------------------- |
| assignment_type | volunteer_claim            |
| status          | pending_caregiver_approval |
| assigned_by     | NULL                       |
| approved_by     | NULL                       |

The caregiver must approve or reject the claim.

### Approval

After caregiver approval:

| Field       | Value                |
| ----------- | -------------------- |
| status      | approved             |
| approved_by | Caregiver profile ID |

### Rejection

After rejection:

| Field  | Value    |
| ------ | -------- |
| status | rejected |

The record remains in the database.

The request becomes eligible for reassignment.

---

## 9.2 Caregiver-Initiated Direct Assignment

A caregiver selects a verified volunteer for an approved request.

Initial assignment:

| Field           | Value                        |
| --------------- | ---------------------------- |
| assignment_type | caregiver_direct             |
| status          | pending_volunteer_acceptance |
| assigned_by     | Caregiver profile ID         |
| approved_by     | NULL                         |

The volunteer must accept or decline.

### Acceptance

| Field  | Value    |
| ------ | -------- |
| status | approved |

### Decline

| Field  | Value    |
| ------ | -------- |
| status | rejected |

The record remains in the database.

The request becomes eligible for reassignment.

---

## 9.3 Assignment Completion

Only the assigned volunteer can complete an approved assignment.

When completed:

```text
assignments.status = completed
requests.status = completed
```

Both changes must happen in the same PostgreSQL transaction.

---

## 9.4 Reassignment

Rejected or cancelled assignments remain as historical records.

Because these statuses are excluded from the partial unique index, a new assignment can be created for the same request.

Completed assignments remain historical records and do not count as active assignments.

---

# 10. Database Relationships

## Profiles to Care Links

One profile can participate in multiple care links.

```text
profiles.id
    |
    +---- care_links.elder_id
    |
    +---- care_links.caregiver_id
```

The care link uses a composite primary key:

```text
(elder_id, caregiver_id)
```

## Profiles to Requests

One elderly profile can create multiple requests.

```text
profiles.id
    |
    +---- requests.elder_id
```

A caregiver can be recorded as the approving profile:

```text
profiles.id
    |
    +---- requests.approved_by
```

## Requests to Assignments

One request can have multiple historical assignment records.

```text
requests.id
    |
    +---- assignments.request_id
```

The database partial unique index ensures at most one active assignment per request.

## Profiles to Assignments

A volunteer can have multiple assignment records:

```text
profiles.id
    |
    +---- assignments.volunteer_id
```

Caregivers can be referenced as:

```text
profiles.id
    |
    +---- assignments.assigned_by
    |
    +---- assignments.approved_by
```

---

# 11. Entity Relationship Diagram

```mermaid
erDiagram
    PROFILES {
        uuid id PK
        varchar name
        varchar email UK
        varchar password_hash
        enum role
        boolean verified
        timestamptz created_at
        timestamptz updated_at
    }

    CARE_LINKS {
        uuid elder_id PK, FK
        uuid caregiver_id PK, FK
        boolean approved
        timestamptz created_at
    }

    REQUESTS {
        uuid id PK
        uuid elder_id FK
        varchar task_type
        varchar area
        text private_address
        enum status
        uuid approved_by FK
        timestamptz approved_at
        timestamptz created_at
        timestamptz updated_at
    }

    ASSIGNMENTS {
        uuid request_id PK, FK
        uuid volunteer_id PK, FK
        enum assignment_type
        enum status
        uuid assigned_by FK
        uuid approved_by FK
        timestamptz created_at
        timestamptz updated_at
    }

    PROFILES ||--o{ CARE_LINKS : initiates
    PROFILES ||--o{ CARE_LINKS : receives
    PROFILES ||--o{ REQUESTS : creates
    PROFILES ||--o{ REQUESTS : approves
    REQUESTS ||--o{ ASSIGNMENTS : has_history
    PROFILES ||--o{ ASSIGNMENTS : volunteers
    PROFILES ||--o{ ASSIGNMENTS : assigns
    PROFILES ||--o{ ASSIGNMENTS : approves
```

---

# 12. Drizzle ORM Schema Organization

Use the following schema files:

```text
src/schemas/
├── schema.ts
├── profiles.schema.ts
├── care-links.schema.ts
├── requests.schema.ts
└── assignments.schema.ts
```

### profiles.schema.ts

Defines:

- `profileRoleEnum`
- `profiles`
- `Profile`
- `NewProfile`

### care-links.schema.ts

Defines:

- `careLinks`
- `CareLink`
- `NewCareLink`

### requests.schema.ts

Defines:

- `requestStatusEnum`
- `requests`
- `Request`
- `NewRequest`

### assignments.schema.ts

Defines:

- `assignmentTypeEnum`
- `assignmentStatusEnum`
- `assignments`
- `Assignment`
- `NewAssignment`

Use explicit TypeScript imports with `.js` extensions where required by the ESM configuration.

---

# 13. Redis Cache Strategy

Redis is not a relational database table.

Use Redis only for caching.

## Care Links

| Property     | Value                                              |
| ------------ | -------------------------------------------------- |
| TTL          | 5 minutes                                          |
| Cached data  | Authenticated user's care links                    |
| Invalidation | Both participants after create, approve, or delete |

## Assistance Requests

| Property     | Value                                     |
| ------------ | ----------------------------------------- |
| TTL          | 5 minutes                                 |
| Cached data  | Elderly user's own request list           |
| Invalidation | After creation, approval, or cancellation |

Caregiver request access must always respect current approved care links.

Do not use stale cache entries to bypass authorization after a care link has been revoked.

---

# 14. Migration Requirements

Use Drizzle Kit to generate and manage migrations.

The migration sequence must respect foreign-key dependencies:

1. Create `profile_role` enum.
2. Create `profiles`.
3. Create `care_links`.
4. Create `request_status` enum.
5. Create `requests`.
6. Create `assignment_type` enum.
7. Create `assignment_status` enum.
8. Create `assignments`.
9. Create the partial unique index for active assignments.

The partial unique index may require a custom SQL migration if the installed Drizzle ORM version does not express the required predicate directly.

Review the generated SQL before applying migrations.

Do not modify production database structures manually without a corresponding migration.

---

# 15. Data Integrity Rules

The following invariants must always hold:

1. Every care link references two existing profiles.
2. Every request references an existing elderly profile.
3. Every assignment references an existing request.
4. Every assignment references an existing volunteer profile.
5. Only one active assignment exists per request.
6. Rejected assignments remain in the database.
7. Cancelled assignments remain in the database.
8. Completed assignments remain in the database.
9. Assignment completion and request completion happen atomically.
10. Caregiver access requires an approved care link.
11. Volunteers must be verified before volunteer-specific operations.
12. Private addresses are not exposed through volunteer-facing queries.

Role-specific foreign-key constraints are not fully enforceable through ordinary foreign keys alone. Enforce role correctness through service-level authorization and validation.

---

# 16. Database Completion Checklist

- [ ] PostgreSQL configured.
- [ ] Drizzle ORM configured.
- [ ] Profiles table created.
- [ ] Care Links table created.
- [ ] Requests table created.
- [ ] Assignments table created.
- [ ] All enums created.
- [ ] All foreign keys created.
- [ ] Composite primary keys created.
- [ ] Required indexes created.
- [ ] Partial unique assignment index created.
- [ ] Migrations generated.
- [ ] Migrations reviewed.
- [ ] Migrations applied.
- [ ] TypeScript schema definitions match the database.
- [ ] No duplicate active assignments can be created.

---

# 17. Scope

This database schema covers the four implemented backend domains:

1. Authentication and Profiles.
2. Care Links.
3. Assistance Requests.
4. Volunteer Assignments.

It does not define database tables for:

- Notifications.
- Messaging.
- Payments.
- Medical records.
- Emergency services.
- Geolocation tracking.
- Volunteer ratings.
- Recurring schedules.

Do not add these tables unless the product requirements explicitly introduce those features.

**The database must preserve historical assignment records while enforcing a single active volunteer assignment per assistance request.**
