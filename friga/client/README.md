# TaskFlow

A simple, professional task management application built as a Graduate Support Engineer Trainee assessment project, developed with AI-assisted development tools.

## Overview

TaskFlow is a Kanban-style task management web application that allows authenticated users to create, view, and update tasks. Tasks are organised into three columns: **Planned**, **In Progress**, and **Complete**.

---

## Features

- **Google Sign-In** — Secure OAuth 2.0 authentication via Google Identity Services
- **Kanban Board** — Three-column layout (Planned / In Progress / Complete)
- **Create Tasks** — Add tasks with a title, optional description, and initial status
- **Update Status** — Change task status inline from any card; task moves to the correct column
- **Responsive** — Works on desktop, tablet, and mobile
- **Loading States** — Skeleton loaders while fetching tasks
- **Empty States** — Helpful prompts when columns or the board are empty
- **Error States** — User-friendly error messages with retry functionality

---

## Tech Stack

| Layer       | Technology                                      |
|-------------|-------------------------------------------------|
| Framework   | React 19 + Vite 8                               |
| Language    | JavaScript (ES2022+)                            |
| Styling     | Tailwind CSS v4                                 |
| Icons       | Lucide React                                    |
| HTTP Client | Axios (with request/response interceptors)      |
| Routing     | React Router v7                                 |
| Auth        | Google Identity Services (GSI)                  |

---

## Architecture

```
client/                        ← This frontend repository
├── src/
│   ├── components/            ← Reusable UI components
│   │   ├── Navbar.jsx         ← Top navigation with user info and logout
│   │   ├── TaskCard.jsx       ← Individual task card with status selector
│   │   ├── TaskColumn.jsx     ← Kanban column for a single status
│   │   ├── CreateTaskModal.jsx← Modal form for creating tasks
│   │   ├── EmptyState.jsx     ← Empty state (page-level and column-level)
│   │   ├── LoadingState.jsx   ← Skeleton loading state
│   │   ├── ErrorState.jsx     ← Error state with retry
│   │   └── ProtectedRoute.jsx ← Route guard for authenticated routes
│   │
│   ├── pages/
│   │   ├── Login.jsx          ← Google Sign-In page
│   │   └── Dashboard.jsx      ← Main Kanban board
│   │
│   ├── services/
│   │   └── api.js             ← Axios instance + all API functions
│   │
│   ├── context/
│   │   └── AuthContext.jsx    ← Auth state, login, logout, JWT management
│   │
│   ├── hooks/
│   │   └── useAuth.js         ← Convenience hook for AuthContext
│   │
│   └── utils/
│       └── constants.js       ← Task statuses, status config, storage keys
│
├── .env.example               ← Environment variable template
├── .gitignore
└── README.md
```

**Frontend ↔ Backend communication:**

```
Browser
  │
  ├─ Google Identity Services (GSI)
  │   └─ Returns Google ID token (credential)
  │
  └─ Axios (src/services/api.js)
       ├─ POST /api/auth/google  ← sends Google credential, receives JWT
       ├─ GET  /api/auth/me      ← validates JWT, returns user
       ├─ GET  /api/tasks        ← fetch all tasks
       ├─ POST /api/tasks        ← create task
       └─ PATCH /api/tasks/:id/status ← update status
```

The frontend **never** connects directly to MongoDB. All data operations go through the backend REST API.

---

## Environment Variables

Create a `.env` file in the `client/` directory (copy from `.env.example`):

```bash
cp .env.example .env
```

| Variable                | Description                                        | Required |
|-------------------------|----------------------------------------------------|----------|
| `VITE_API_URL`          | Backend base URL (no trailing slash)               | ✅        |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID (from Google Console)   | ✅        |

**Example `.env` for local development:**
```
VITE_API_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=123456789-abc.apps.googleusercontent.com
```

> **Security:** Only the Client ID is included on the frontend. The Google Client Secret lives exclusively on the backend. Never commit `.env` files.

---

## Local Development

### Prerequisites

- Node.js 18+
- npm 9+
- A running backend server (see Backend Configuration)
- Google Cloud project with OAuth 2.0 credentials

### Steps

```bash
# 1. Clone the repository
git clone <repo-url>
cd client

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env with your values

# 4. Start the dev server
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## Google Authentication Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select an existing one)
3. Navigate to **APIs & Services → Credentials**
4. Click **Create Credentials → OAuth 2.0 Client ID**
5. Choose **Web application**
6. Add **Authorised JavaScript origins**:
   - `http://localhost:5173` (development)
   - `https://your-app.vercel.app` (production)
7. Click **Create** and copy the **Client ID**
8. Set `VITE_GOOGLE_CLIENT_ID=<your-client-id>` in `.env`

> The **Client Secret** is only needed on the backend for token verification. Do not add it to the frontend.

---

## Backend Configuration

The frontend expects a backend with the following endpoints:

| Method | Path                       | Description                            |
|--------|----------------------------|----------------------------------------|
| POST   | `/api/auth/google`         | Exchange Google credential for JWT     |
| GET    | `/api/auth/me`             | Validate JWT, return current user      |
| GET    | `/api/tasks`               | Fetch all tasks for authenticated user |
| POST   | `/api/tasks`               | Create a new task                      |
| PATCH  | `/api/tasks/:id/status`    | Update task status                     |

**Expected request/response shapes:**

```js
// POST /api/auth/google
// Body: { credential: "<google-id-token>" }
// Response: { token: "<jwt>", user: { _id, name, email, picture } }

// GET /api/tasks
// Response: [{ _id, title, description, status, createdAt, userId }]

// POST /api/tasks
// Body: { title, description?, status }
// Response: { _id, title, description, status, createdAt, userId }

// PATCH /api/tasks/:id/status
// Body: { status: "Planned" | "In Progress" | "Complete" }
// Response: { _id, title, description, status, createdAt, userId }
```

The backend should run on Render and return `401` for invalid/expired JWTs — the frontend will automatically clear auth state and redirect to `/login`.

---

## Deployment

### Vercel Deployment

1. Push the `client/` directory to a GitHub repository
2. Go to [Vercel](https://vercel.com/) and import the repository
3. Set the **Root Directory** to `client/` (if the repo contains other directories)
4. Add environment variables in Vercel dashboard:
   - `VITE_API_URL` → your Render backend URL (e.g. `https://your-backend.onrender.com`)
   - `VITE_GOOGLE_CLIENT_ID` → your Google Client ID
5. Deploy

> Add your Vercel production URL (`https://your-app.vercel.app`) to the **Authorised JavaScript origins** in Google Cloud Console.

### API Configuration

The `VITE_API_URL` environment variable controls where API requests are sent:

- **Local dev:** `http://localhost:5000`
- **Production:** `https://your-backend.onrender.com`

All Axios requests attach the JWT via the `Authorization: Bearer <token>` header automatically.

---

## Known Limitations

- **JWT stored in localStorage:** Sufficient for this assessment; production apps typically use `httpOnly` cookies to mitigate XSS risk.
- **No offline support:** Requires an active network connection.
- **Single user per session:** No multi-tab synchronisation; refreshing loads the latest data from the backend.
- **No drag-and-drop:** Tasks are moved between columns via the status dropdown, not by dragging.

---

## Assumptions

1. Backend returns tasks as a flat array or `{ tasks: [...] }` — both are handled.
2. Task objects have `_id` (MongoDB ObjectId), `title`, `description`, `status`, `createdAt`, and `userId`.
3. Backend returns `401` for expired/invalid JWTs; the frontend handles this automatically.
4. Google Identity Services is available (requires an active internet connection on the login page).
5. The backend handles CORS to allow requests from the frontend origin.

---

## AI Usage

This application was developed using **AI-assisted development tools**, specifically [Google Antigravity (AGY)](https://antigravity.dev) powered by Google DeepMind's Gemini models.

AI assistance was used for:
- Generating the initial component structure and boilerplate
- Writing API service functions with proper error handling
- Implementing authentication flow and protected routing
- Crafting accessible, responsive UI components
- Writing this README

All generated code was reviewed for correctness, security, and alignment with the assessment requirements.
