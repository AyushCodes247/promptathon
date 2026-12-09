# Elderly Assistance Platform — API Reference

## 1. Overview

This document defines the backend API for the Elderly Assistance Platform.

The platform has three user roles:

- `elderly`
- `caregiver`
- `volunteer`

### Technology

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- Drizzle ORM
- Redis
- JWT authentication
- Zod validation

### API Base URL

```text
/api/v1
```

The API is organized into four domains:

| Domain | Base path |
|---|---|
| Authentication | `/auth` |
| Care Links | `/care-links` |
| Assistance Requests | `/requests` |
| Volunteer Assignments | `/assignments` |

All endpoints use JSON unless otherwise specified.

---

## 2. Authentication

### Authentication mechanism

The API uses:

- JWT access tokens.
- JWT refresh tokens.
- HttpOnly refresh-token cookies.
- Argon2id password hashing.

| Token | Expiration |
|---|---|
| Access token | 20 minutes |
| Refresh token | 7 days |

Authenticated endpoints require:

```http
Authorization: Bearer <access_token>
```

Refresh tokens are sent through the configured HttpOnly cookie.

### User roles

| Role | Description |
|---|---|
| `elderly` | Creates assistance requests and manages caregiver relationships |
| `caregiver` | Supervises linked elderly users and their requests |
| `volunteer` | Claims or accepts assistance assignments |

Volunteer-specific operations require `verified = true`.

---

## 3. Standard Response Format

### Success

```json
{
  "success": true,
  "message": "Operation completed successfully.",
  "data": {}
}
```

### Error

```json
{
  "success": false,
  "message": "An error occurred."
}
```

### HTTP status codes

| Status | Meaning |
|---|---|
| 200 | Successful operation |
| 201 | Resource created |
| 400 | Invalid input |
| 401 | Authentication required |
| 403 | Permission denied |
| 404 | Resource not found |
| 409 | Resource or state conflict |
| 429 | Rate limit exceeded |
| 500 | Internal server error |

---

# 4. Authentication API

Base path:

```text
/auth
```

## 4.1 Register

```http
POST /auth/register
```

Creates a new user account.

### Request body

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "StrongPassword123",
  "role": "elderly"
}
```

Allowed roles:

```json
["elderly", "caregiver", "volunteer"]
```

### Response

```json
{
  "success": true,
  "message": "Account created successfully.",
  "data": {
    "user": {
      "publicId": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "elderly",
      "verified": false
    }
  }
}
```

New users must not be allowed to set their own verification status.

## 4.2 Login

```http
POST /auth/login
```

### Request body

```json
{
  "email": "john@example.com",
  "password": "StrongPassword123"
}
```

### Response

```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "accessToken": "jwt-access-token",
    "user": {
      "publicId": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "elderly",
      "verified": false
    }
  }
}
```

The refresh token is delivered through an HttpOnly cookie.

## 4.3 Refresh Token

```http
POST /auth/refresh
```

Uses the refresh-token cookie to issue a new access token.

### Response

```json
{
  "success": true,
  "message": "Token refreshed successfully.",
  "data": {
    "accessToken": "new-access-token"
  }
}
```

## 4.4 Get Current User

```http
GET /auth/me
```

Authentication required.

### Response

```json
{
  "success": true,
  "message": "User retrieved successfully.",
  "data": {
    "user": {
      "publicId": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "elderly",
      "verified": false
    }
  }
}
```

## 4.5 Logout

```http
POST /auth/logout
```

Authentication required.

Clears the refresh-token cookie and invalidates the refresh token according to the authentication implementation.

---

# 5. Care Links API

Base path:

```text
/care-links
```

Care Links establish authorization relationships between elderly users and caregivers.

A newly created relationship requires caregiver approval.

## 5.1 Create Care Link

```http
POST /care-links/
```

**Access:** Elderly only.

Creates a pending relationship with a caregiver.

### Request body

```json
{
  "caregiverId": "caregiver-profile-uuid"
}
```

### Response

```json
{
  "success": true,
  "message": "Care link request created successfully.",
  "data": {
    "elderId": "elder-profile-uuid",
    "caregiverId": "caregiver-profile-uuid",
    "approved": false
  }
}
```

## 5.2 Get My Care Links

```http
GET /care-links/
```

**Access:** Elderly and caregiver.

Returns relationships associated with the authenticated user.

The response must reflect the user's role and relationship status.

### Example response

```json
{
  "success": true,
  "message": "Care links retrieved successfully.",
  "data": {
    "careLinks": [
      {
        "elderId": "elder-profile-uuid",
        "caregiverId": "caregiver-profile-uuid",
        "approved": true,
        "createdAt": "2026-12-09T10:00:00.000Z"
      }
    ]
  }
}
```

## 5.3 Approve Care Link

```http
PATCH /care-links/:elderId/approve
```

**Access:** Caregiver only.

Approves a pending relationship initiated by the specified elderly user.

### Response

```json
{
  "success": true,
  "message": "Care link approved successfully.",
  "data": {
    "elderId": "elder-profile-uuid",
    "caregiverId": "caregiver-profile-uuid",
    "approved": true
  }
}
```

Only the intended caregiver can approve the relationship.

## 5.4 Remove Care Link

```http
DELETE /care-links/:otherUserId
```

**Access:** Either participant.

Removes the relationship between the authenticated user and the other participant.

### Response

```json
{
  "success": true,
  "message": "Care link removed successfully.",
  "data": null
}
```

Removing a relationship must revoke the caregiver's access to that elderly user's protected information.

---

# 6. Assistance Requests API

Base path:

```text
/requests
```

Assistance requests are created by elderly users and managed by authorized caregivers.

## 6.1 Create Assistance Request

```http
POST /requests
```

**Access:** Elderly only.

### Request body

```json
{
  "taskType": "Grocery Shopping",
  "area": "Mathura",
  "privateAddress": "House 123, Example Street"
}
```

### Response

```json
{
  "success": true,
  "message": "Assistance request created successfully.",
  "data": {
    "request": {
      "id": "request-uuid",
      "elderId": "elder-profile-uuid",
      "taskType": "Grocery Shopping",
      "area": "Mathura",
      "privateAddress": "House 123, Example Street",
      "status": "pending",
      "approvedBy": null,
      "approvedAt": null,
      "createdAt": "2026-12-09T10:00:00.000Z"
    }
  }
}
```

The request owner may receive their private address in their own response.

## 6.2 Get Assistance Requests

```http
GET /requests
```

**Access:** Elderly and caregiver.

Behavior:

- Elderly users receive their own requests.
- Caregivers receive requests belonging to elderly users with approved care links.
- Other users must not access these records.

### Example response

```json
{
  "success": true,
  "message": "Requests retrieved successfully.",
  "data": {
    "requests": [
      {
        "id": "request-uuid",
        "elderId": "elder-profile-uuid",
        "taskType": "Grocery Shopping",
        "area": "Mathura",
        "privateAddress": "House 123, Example Street",
        "status": "pending",
        "createdAt": "2026-12-09T10:00:00.000Z"
      }
    ]
  }
}
```

Private addresses may only be returned to the elderly owner and authorized caregivers.

## 6.3 Approve Assistance Request

```http
PATCH /requests/:requestId/approve
```

**Access:** Caregiver only.

The caregiver must have an approved care link with the request owner.

### Response

```json
{
  "success": true,
  "message": "Assistance request approved successfully.",
  "data": {
    "request": {
      "id": "request-uuid",
      "status": "approved",
      "approvedBy": "caregiver-profile-uuid",
      "approvedAt": "2026-12-09T11:00:00.000Z"
    }
  }
}
```

Only pending requests may be approved.

## 6.4 Cancel Assistance Request

```http
PATCH /requests/:requestId/cancel
```

**Access:** Elderly owner only.

Only the owner may cancel their pending request.

### Response

```json
{
  "success": true,
  "message": "Assistance request cancelled successfully.",
  "data": {
    "request": {
      "id": "request-uuid",
      "status": "cancelled"
    }
  }
}
```

---

# 7. Volunteer Assignments API

Base path:

```text
/assignments
```

This domain supports two assignment workflows.

### Workflow A — Volunteer Claim

```text
Volunteer claims request
        ↓
Pending caregiver approval
        ↓
Caregiver approves or rejects
        ↓
Approved / Rejected
```

### Workflow B — Caregiver Direct Assignment

```text
Caregiver selects verified volunteer
        ↓
Pending volunteer acceptance
        ↓
Volunteer accepts or declines
        ↓
Approved / Rejected
```

Only one active assignment may exist for a request.

## 7.1 Get Available Requests

```http
GET /assignments/available
```

**Access:** Verified volunteers only.

Returns approved requests that do not currently have an active assignment.

### Example response

```json
{
  "success": true,
  "message": "Available requests retrieved successfully.",
  "data": {
    "requests": [
      {
        "id": "request-uuid",
        "elderId": "elder-profile-uuid",
        "taskType": "Grocery Shopping",
        "area": "Mathura",
        "createdAt": "2026-12-09T10:00:00.000Z"
      }
    ]
  }
}
```

**Important:** Never include `privateAddress` in this response.

## 7.2 Claim Request

```http
POST /assignments/claim/:requestId
```

**Access:** Verified volunteers only.

Creates a volunteer-initiated assignment.

### Response

```json
{
  "success": true,
  "message": "Request claimed. Awaiting caregiver approval.",
  "data": {
    "assignment": {
      "requestId": "request-uuid",
      "volunteerId": "volunteer-profile-uuid",
      "assignmentType": "volunteer_claim",
      "status": "pending_caregiver_approval",
      "assignedBy": null,
      "approvedBy": null
    }
  }
}
```

## 7.3 Directly Assign Volunteer

```http
POST /assignments/direct
```

**Access:** Caregiver only.

### Request body

```json
{
  "requestId": "request-uuid",
  "volunteerId": "volunteer-profile-uuid"
}
```

The caregiver must have an approved care link with the request owner.

The selected volunteer must be verified.

### Response

```json
{
  "success": true,
  "message": "Volunteer assignment created. Awaiting volunteer acceptance.",
  "data": {
    "assignment": {
      "requestId": "request-uuid",
      "volunteerId": "volunteer-profile-uuid",
      "assignmentType": "caregiver_direct",
      "status": "pending_volunteer_acceptance",
      "assignedBy": "caregiver-profile-uuid",
      "approvedBy": null
    }
  }
}
```

## 7.4 Approve Volunteer Claim

```http
PATCH /assignments/:requestId/:volunteerId/approve
```

**Access:** Authorized caregiver only.

Approves a volunteer-initiated claim.

### Response

```json
{
  "success": true,
  "message": "Volunteer claim approved successfully.",
  "data": {
    "assignment": {
      "requestId": "request-uuid",
      "volunteerId": "volunteer-profile-uuid",
      "assignmentType": "volunteer_claim",
      "status": "approved",
      "approvedBy": "caregiver-profile-uuid"
    }
  }
}
```

## 7.5 Reject Volunteer Claim

```http
PATCH /assignments/:requestId/:volunteerId/reject
```

**Access:** Authorized caregiver only.

Rejects a pending volunteer claim.

### Response

```json
{
  "success": true,
  "message": "Volunteer claim rejected successfully.",
  "data": {
    "assignment": {
      "requestId": "request-uuid",
      "volunteerId": "volunteer-profile-uuid",
      "status": "rejected"
    }
  }
}
```

Rejected assignments remain in the database.

The request becomes eligible for reassignment.

## 7.6 Accept Direct Assignment

```http
PATCH /assignments/:requestId/:volunteerId/accept
```

**Access:** Assigned verified volunteer only.

### Response

```json
{
  "success": true,
  "message": "Assignment accepted successfully.",
  "data": {
    "assignment": {
      "requestId": "request-uuid",
      "volunteerId": "volunteer-profile-uuid",
      "status": "approved"
    }
  }
}
```

## 7.7 Decline Direct Assignment

```http
PATCH /assignments/:requestId/:volunteerId/decline
```

**Access:** Assigned volunteer only.

### Response

```json
{
  "success": true,
  "message": "Assignment declined successfully.",
  "data": {
    "assignment": {
      "requestId": "request-uuid",
      "volunteerId": "volunteer-profile-uuid",
      "status": "rejected"
    }
  }
}
```

## 7.8 Complete Assignment

```http
PATCH /assignments/:requestId/:volunteerId/complete
```

**Access:** Assigned volunteer only.

Only an approved assignment may be completed.

The operation must:

1. Verify assignment ownership.
2. Verify assignment status is `approved`.
3. Update assignment status to `completed`.
4. Update the associated request status to `completed`.
5. Execute both updates within one database transaction.

### Response

```json
{
  "success": true,
  "message": "Assignment completed successfully.",
  "data": {
    "assignment": {
      "requestId": "request-uuid",
      "volunteerId": "volunteer-profile-uuid",
      "status": "completed"
    }
  }
}
```

## 7.9 Get My Assignments

```http
GET /assignments
```

**Access:** Verified volunteers and caregivers.

Behavior:

**Volunteer**
- Returns assignments belonging to the authenticated volunteer.

**Caregiver**
- Returns assignments for requests belonging to elderly users connected through approved care links.

The response must not expose private addresses to unauthorized users.

### Example response

```json
{
  "success": true,
  "message": "Assignments retrieved successfully.",
  "data": {
    "assignments": [
      {
        "requestId": "request-uuid",
        "volunteerId": "volunteer-profile-uuid",
        "assignmentType": "volunteer_claim",
        "status": "approved",
        "createdAt": "2026-12-09T10:00:00.000Z"
      }
    ]
  }
}
```

---

# 8. Authorization Matrix

| Operation | Elderly | Caregiver | Volunteer |
|---|---|---|---|
| Register | Yes | Yes | Yes |
| Login | Yes | Yes | Yes |
| Create care link | Yes | No | No |
| Approve care link | No | Yes | No |
| Remove own care link | Yes | Yes | No |
| Create assistance request | Yes | No | No |
| View own requests | Yes | No | No |
| View linked elderly requests | No | Yes | No |
| Approve assistance request | No | Yes | No |
| Cancel own pending request | Yes | No | No |
| View available requests | No | No | Verified |
| Claim request | No | No | Verified |
| Directly assign volunteer | No | Yes | No |
| Approve volunteer claim | No | Yes | No |
| Reject volunteer claim | No | Yes | No |
| Accept direct assignment | No | No | Assigned volunteer |
| Decline direct assignment | No | No | Assigned volunteer |
| Complete assignment | No | No | Assigned volunteer |
| View own assignments | No | Yes | Yes |

Authorization must be enforced by the backend.

---

# 9. Data Privacy Rules

1. Password hashes must never appear in API responses.
2. Refresh tokens must not be exposed in JSON responses.
3. Volunteers must never receive private addresses from available requests.
4. Caregivers may only access elderly users with approved care links.
5. Removing a care link must revoke caregiver access.
6. Users may only modify resources they own or are authorized to manage.
7. Never rely solely on frontend role checks.

---

# 10. API Implementation Notes

- Use Zod for request validation.
- Use Express authentication middleware.
- Use typed controllers.
- Keep business logic in service functions.
- Use Drizzle for database queries.
- Use transactions for atomic operations.
- Use PostgreSQL constraints to enforce concurrency.
- Handle unique constraint violations as HTTP 409.
- Use Redis caching for Care Links and elderly request lists, with five-minute TTL and mutation invalidation.
- Never expose internal database errors.
- Do not return sensitive fields unnecessarily.

---

# 11. Important Scope Notes

The API described here documents the four implemented backend domains:

1. Authentication.
2. Care Links.
3. Assistance Requests.
4. Volunteer Assignments.

The following are not specified as implemented API domains in this document:

- Notifications.
- Chat or messaging.
- Payment processing.
- Medical records.
- Emergency services.
- Geolocation tracking.
- Volunteer ratings.
- Recurring schedules.

Do not assume these features exist.

Full end-to-end testing is performed during frontend integration.