# TaskFlow Backend

A simple, secure, production-ready REST API for the TaskFlow task management application. Built as a Graduate Support Engineer Trainee assessment project, developed with AI-assisted development tools.

---

## Overview

TaskFlow Backend is a Node.js/Express REST API that:

- Verifies Google ID tokens using `google-auth-library`
- Issues application JWTs for session management
- Stores users and tasks in MongoDB Atlas via Mongoose
- Enforces per-user data isolation at the database query level
- Serves as the exclusive data layer between the React frontend and MongoDB

---

## Features

- **Google Authentication** — Verifies Google ID tokens; issues application JWTs
- **JWT-protected routes** — All task endpoints require a valid Bearer token
- **User isolation** — Users can only read and update their own tasks
- **Input validation** — Title, status, and ObjectId validation with consistent error responses
- **Security** — Helmet, restricted CORS, rate limiting, and safe error messages
- **Health endpoint** — `/api/health` for Render health checks and uptime monitoring

---

## Architecture

```
React Frontend (Vercel)
       │
       │ HTTPS + Authorization: Bearer JWT
       ▼
Express API (Render)
  ├── /api/auth/google  ← verifies Google token, returns JWT
  ├── /api/auth/me      ← returns current user
  ├── /api/tasks        ← CRUD (auth required)
  └── /api/health       ← public health check
       │
       │ Mongoose
       ▼
MongoDB Atlas
```

The frontend **never** connects directly to MongoDB. All data flows through this API.

---

## Tech Stack

| Technology         | Purpose                              |
|--------------------|--------------------------------------|
| Node.js            | Runtime                              |
| Express.js v5      | HTTP framework                       |
| Mongoose           | MongoDB ODM                          |
| google-auth-library| Google ID token verification         |
| jsonwebtoken       | JWT generation and verification      |
| helmet             | Security headers                     |
| cors               | Cross-Origin Resource Sharing        |
| express-rate-limit | Rate limiting                        |
| morgan             | HTTP request logging                 |
| dotenv             | Environment variable loading         |
| nodemon            | Dev auto-restart (devDependency)     |

---

## Folder Structure

```
server/
├── src/
│   ├── config/
│   │   └── database.js          ← MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    ← Google login, /me
│   │   └── taskController.js   ← getTasks, createTask, updateTaskStatus
│   ├── middleware/
│   │   ├── authMiddleware.js    ← JWT verification, req.user population
│   │   ├── errorMiddleware.js  ← Centralized error handling
│   │   └── notFoundMiddleware.js ← 404 handler
│   ├── models/
│   │   ├── User.js              ← User schema (googleId, email, name, picture)
│   │   └── Task.js             ← Task schema (userId, title, description, status)
│   ├── routes/
│   │   ├── authRoutes.js        ← POST /google, GET /me
│   │   └── taskRoutes.js       ← GET /, POST /, PATCH /:id/status
│   ├── utils/
│   │   ├── constants.js         ← TASK_STATUS_LIST
│   │   └── generateToken.js    ← JWT signing
│   ├── app.js                   ← Express app setup
│   └── server.js                ← Entry point (DB connect → server start)
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Environment Variables

Create a `.env` file from `.env.example`:

```bash
cp .env.example .env
```

| Variable           | Description                                         | Required |
|--------------------|-----------------------------------------------------|----------|
| `PORT`             | Server port (Render sets this automatically)        | No       |
| `MONGODB_URI`      | MongoDB Atlas connection string                     | ✅        |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID                          | ✅        |
| `JWT_SECRET`       | Random secret for signing JWTs (min 32 chars)       | ✅        |
| `CLIENT_URL`       | Frontend origin for CORS (no trailing slash)        | ✅        |
| `NODE_ENV`         | `development` or `production`                       | No       |

**Generate a secure JWT_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

## MongoDB Atlas Setup

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free cluster
2. Create a database user with read/write access
3. Add your IP address (or `0.0.0.0/0` for Render) to the IP Access List
4. Click **Connect → Drivers** and copy the connection string
5. Replace `<password>` with your database user's password
6. Set `MONGODB_URI` in your `.env` file

---

## Google Authentication Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to **APIs & Services → Credentials**
3. Create an **OAuth 2.0 Client ID** (Web application)
4. Add **Authorised JavaScript origins** for your frontend (Vercel URL)
5. Copy the **Client ID** and set `GOOGLE_CLIENT_ID` in `.env`

> **The Client Secret is NOT needed on the backend** for this implementation.
> `google-auth-library` verifies the ID token using Google's public keys and the Client ID.

---

## API Endpoints

### Health Check

#### `GET /api/health`

No authentication required.

**Response:**
```json
{
  "success": true,
  "message": "TaskFlow API is running",
  "environment": "production",
  "timestamp": "2026-09-16T04:00:00.000Z"
}
```

---

### Authentication

#### `POST /api/auth/google`

Exchange a Google ID token for an application JWT.

**Request Body:**
```json
{
  "credential": "<google-id-token-from-gsi>"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "token": "<jwt>",
  "user": {
    "id": "64f...",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "picture": "https://lh3.googleusercontent.com/..."
  }
}
```

**Error Responses:**
| Status | Reason |
|--------|--------|
| 400    | Missing or invalid `credential` field |
| 401    | Google token verification failed |

---

#### `GET /api/auth/me`

Returns the currently authenticated user.

**Headers:** `Authorization: Bearer <jwt>`

**Success Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "64f...",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "picture": "https://lh3.googleusercontent.com/..."
  }
}
```

**Error Responses:**
| Status | Reason |
|--------|--------|
| 401    | Missing, invalid, or expired JWT |
| 404    | User record not found |

---

### Tasks

All task endpoints require `Authorization: Bearer <jwt>`.

#### `GET /api/tasks`

Fetch all tasks for the authenticated user, sorted newest first.

**Success Response (200):**
```json
{
  "success": true,
  "tasks": [
    {
      "_id": "64f...",
      "userId": "64f...",
      "title": "Complete assessment",
      "description": "Finish the task management project",
      "status": "Planned",
      "createdAt": "2026-09-16T04:00:00.000Z",
      "updatedAt": "2026-09-16T04:00:00.000Z"
    }
  ]
}
```

---

#### `POST /api/tasks`

Create a new task.

**Request Body:**
```json
{
  "title": "Learn MongoDB",
  "description": "Practice MongoDB queries",
  "status": "Planned"
}
```

| Field         | Type   | Required | Notes                                      |
|---------------|--------|----------|--------------------------------------------|
| `title`       | string | ✅        | Non-empty, max 200 chars                   |
| `description` | string | No       | Optional, max 1000 chars                   |
| `status`      | string | No       | `Planned` / `In Progress` / `Complete`. Default: `Planned` |

**Success Response (201):**
```json
{
  "success": true,
  "task": {
    "_id": "64f...",
    "userId": "64f...",
    "title": "Learn MongoDB",
    "description": "Practice MongoDB queries",
    "status": "Planned",
    "createdAt": "2026-09-16T04:00:00.000Z",
    "updatedAt": "2026-09-16T04:00:00.000Z"
  }
}
```

**Error Responses:**
| Status | Reason |
|--------|--------|
| 400    | Missing/empty title, or invalid status value |
| 401    | Unauthenticated |

---

#### `PATCH /api/tasks/:id/status`

Update the status of a specific task.

**URL Parameter:** `:id` — MongoDB ObjectId of the task

**Request Body:**
```json
{
  "status": "In Progress"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "task": {
    "_id": "64f...",
    "title": "Learn MongoDB",
    "status": "In Progress",
    ...
  }
}
```

**Error Responses:**
| Status | Reason |
|--------|--------|
| 400    | Invalid ObjectId format, or invalid status value |
| 401    | Unauthenticated |
| 404    | Task not found, or task belongs to another user |

> **Security note:** A 404 is returned whether the task doesn't exist OR belongs to another user. This prevents information leakage.

---

## Local Development

### Prerequisites

- Node.js 18+
- npm 9+
- A MongoDB Atlas cluster
- Google Cloud project with OAuth 2.0 credentials

### Steps

```bash
# 1. Navigate to the server directory
cd server

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env with your values

# 4. Start the development server (with auto-restart)
npm run dev
```

The API will be available at `http://localhost:5000`.

Test the health endpoint:
```bash
curl http://localhost:5000/api/health
```

---

## Frontend Integration

The React frontend sends:

```
Authorization: Bearer <JWT>
```

on all authenticated requests via an Axios interceptor. The frontend's base URL points to `VITE_API_URL` which should equal the Render deployment URL in production.

---

## CORS Configuration

CORS is restricted to the origin defined in `CLIENT_URL`. Do not use `origin: '*'`.

| Environment | CLIENT_URL |
|-------------|------------|
| Development | `http://localhost:5173` |
| Production  | `https://your-app.vercel.app` |

In production, set `CLIENT_URL` in Render's environment variables dashboard.

---

## Render Deployment

1. Push the `server/` directory to a GitHub repository
2. Go to [Render](https://render.com/) and create a new **Web Service**
3. Connect the GitHub repository
4. Configure:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add environment variables in Render dashboard:
   - `MONGODB_URI`
   - `GOOGLE_CLIENT_ID`
   - `JWT_SECRET`
   - `CLIENT_URL` → your Vercel frontend URL
   - `NODE_ENV=production`
6. Deploy

Render will automatically assign `PORT`. The app reads `process.env.PORT || 5000`.

---

## Security Notes

| Concern | Implementation |
|---|---|
| Google token forgery | `google-auth-library` verifies signature and `aud` claim against `GOOGLE_CLIENT_ID` |
| Cross-user task access | DB queries always filter by `{ _id, userId: req.user.id }` |
| JWT tampering | Signature verified with `JWT_SECRET`; user existence re-confirmed in DB |
| Secret exposure | All secrets in env vars; `.env` excluded from git |
| Brute force | Auth routes limited to 20 req/15 min; API limited to 100 req/15 min |
| XSS / injection | Helmet headers; Mongoose sanitizes query values |
| Stack trace leak | `errorMiddleware` suppresses details in production |
| CORS bypass | Restricted to `CLIENT_URL`; no wildcard |

---

## Known Limitations

- Google is the only authentication provider
- No password-based authentication
- No task sharing or collaboration
- No team management
- No due dates or priority levels
- No file attachments
- No notifications
- No recurring tasks
- No pagination on task list (acceptable for assessment scope)

---

## Assumptions

1. Only authenticated users can manage tasks
2. Each task belongs to exactly one user
3. Users can only view and update their own tasks
4. Task title is required; description is optional
5. New tasks default to `Planned`
6. Status is restricted to exactly: `Planned`, `In Progress`, `Complete`
7. `google-auth-library` uses Google's public JWKS endpoint to verify tokens (no Client Secret needed on backend for this flow)
8. Tokens are verified against `GOOGLE_CLIENT_ID` as the audience claim

---

## AI Usage

This backend was developed using **AI-assisted development tools**, specifically [Google Antigravity (AGY)](https://antigravity.dev) powered by Google DeepMind's Gemini models.

AI assistance was used for:
- Generating the initial project structure and boilerplate
- Implementing authentication and JWT flows
- Writing secure Mongoose queries with ownership checks
- Designing centralized error handling middleware
- Authoring this README

All generated code was reviewed for correctness, security, and alignment with the assessment requirements.
