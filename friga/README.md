# TaskFlow — Simple Task Management Application

> **Frigga Cloud Labs Technical Assessment**  
> Graduate Support Engineer Trainee | MERN Stack | Developed with AI-assisted development using the Code0 VS Code extension

TaskFlow is a focused, secure, full-stack task management application built with the MERN stack (MongoDB, Express.js, React, Node.js). Authenticated users can organise tasks on a Kanban board with three statuses: **Planned**, **In Progress**, and **Complete**.

---

## Assessment Requirements Compliance

| Requirement | Implementation Details | Status |
|---|---|:---:|
| **1. User Authentication** | Email/password registration & login; Google Sign-In via Google Identity Services (GSI); server-side ID token verification via `google-auth-library`; 7-day signed JWT | ✅ |
| **2. Create Tasks** | Modal form with real-time validation (title required, max 200 chars; optional description max 1000 chars; status selection) | ✅ |
| **3. View List of Tasks** | Responsive Kanban board displaying tasks in 3 distinct columns, ordered by newest first | ✅ |
| **4. Update Task Status** | Inline status dropdown on each task card with optimistic UI updates and automated rollback on network failure | ✅ |
| **5. Exactly 3 Statuses** | Strictly constrained to: `Planned`, `In Progress`, `Complete` (enforced on both client and server schema) | ✅ |
| **MongoDB Integration** | Mongoose schemas for `User` and `Task`; MongoDB Atlas; compound index `{ userId: 1, createdAt: -1 }` | ✅ |
| **Express Backend** | REST API on Node.js + Express; JWT-protected routes; helmet, CORS, rate limiting | ✅ |
| **React Frontend** | React 19 + Vite + Tailwind CSS; React Router v7; Axios with JWT interceptor | ✅ |
| **Validations & Error Handling** | Client-side form validation + server-side Mongoose validation + centralized error middleware | ✅ |
| **Data Isolation** | Compound DB query `{ _id: taskId, userId: req.user.id }` prevents cross-user access | ✅ |

---

## Application Features

- **Authentication**: Register/login with email & password, or sign in with Google (OAuth 2.0)
- **Kanban Board**: Three-column board (Planned / In Progress / Complete) with task counts
- **Create Tasks**: Modal form with title (required), optional description, and initial status
- **Update Status**: Inline status selector on every task card; card moves to the correct column on success
- **Responsive UI**: Works on desktop, tablet, and mobile; Tailwind CSS styling
- **Loading States**: Skeleton loaders while fetching tasks
- **Empty States**: Helpful prompts when the board or a column is empty
- **Error States**: User-friendly error messages with retry functionality
- **Protected Routes**: Dashboard and task actions require a valid JWT; expired tokens redirect to login

---

## Application Architecture

```text
                              ┌─────────────────────────────────────────┐
                              │            Client (Vercel)              │
                              │     React 19 + Vite + Tailwind CSS      │
                              └──────────────────┬──────────────────────┘
                                                 │
                                       HTTPS / REST API
                                (Bearer JWT in Authorization header)
                                                 │
                                                 ▼
                              ┌─────────────────────────────────────────┐
                              │             Server (Render)             │
                              │            Node.js + Express            │
                              └─────────┬─────────────────────┬─────────┘
                                        │                     │
                   Server-side Token Verification     MongoDB Driver (Mongoose)
                                        │                     │
                                        ▼                     ▼
                              ┌──────────────────┐  ┌──────────────────┐
                              │ Google OAuth 2.0 │  │  MongoDB Atlas   │
                              │    Identity      │  │     Database     │
                              └──────────────────┘  └──────────────────┘
```

Data flow: React frontend → Axios (JWT attached automatically) → Express REST API → Mongoose → MongoDB Atlas. The frontend never connects directly to the database.

---

## Repository Structure

```text
friga/                              # Root of the assessment repository
├── client/                         # Frontend application (React + Vite)
│   ├── public/                     # Favicons and static assets
│   ├── src/
│   │   ├── components/             # Navbar, TaskCard, TaskColumn, CreateTaskModal,
│   │   │   │                       # EmptyState, ErrorState, LoadingState, ProtectedRoute
│   │   │   ├── context/            # AuthContext (user session, JWT, login/logout)
│   │   │   ├── hooks/              # useAuth custom hook
│   │   │   ├── pages/              # Login, Register, Dashboard
│   │   │   ├── services/           # Axios instance with request/response interceptors
│   │   │   ├── utils/              # Status definitions, colors, constants
│   │   │   ├── App.jsx             # Route definitions & protection
│   │   │   └── main.jsx            # Application entry point
│   │   ├── .env.example            # Environment template for frontend
│   │   ├── package.json            # Frontend dependencies & build scripts
│   │   ├── index.html              # HTML entry point
│   │   └── vite.config.js          # Vite config (Tailwind + React plugins)
│   └── README.md                   # Detailed frontend documentation
│
├── server/                         # Backend REST API (Node.js + Express)
│   ├── src/
│   │   ├── config/                 # MongoDB Atlas connection setup
│   │   ├── controllers/            # Auth and Task business logic
│   │   ├── middleware/             # JWT auth, error handling, 404 handler
│   │   ├── models/                 # Mongoose schemas (User, Task)
│   │   ├── routes/                 # Express route definitions
│   │   ├── utils/                  # Token generation, system constants
│   │   ├── app.js                  # Express app configuration (helmet, cors, rate-limit)
│   │   └── server.js               # Server startup entry point
│   ├── .env.example                # Environment template for backend
│   ├── package.json                # Backend dependencies & scripts
│   └── README.md                   # Detailed backend documentation
│
├── .gitignore                      # Root gitignore protecting all secrets and builds
└── README.md                       # Master project documentation (this file)
```

---

## Getting Started Locally

### Prerequisites
- **Node.js**: v18.0.0 or later (v20+ recommended)
- **npm**: v9.0.0 or later
- **MongoDB Atlas**: A free cluster with a database connection string
- **Google Cloud Console**: OAuth 2.0 Web Client ID (for Google Sign-In)

---

### Step 1: Set Up Backend (`server`)

1. Open a terminal and navigate to the `server` directory:
   ```bash
   cd server
   npm install
   ```

2. Create `.env` file from the template:
   ```bash
   cp .env.example .env
   ```

3. Fill in your environment variables in `server/.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/taskflow?retryWrites=true&w=majority
   GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
   JWT_SECRET=generate-a-strong-random-secret
   CLIENT_URL=http://localhost:5173
   NODE_ENV=development
   ```

   > **Tip:** Generate a secure `JWT_SECRET` in terminal:
   > ```bash
   > node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   > ```

4. Start the backend server:
   ```bash
   npm run dev
   ```
   Backend will start on `http://localhost:5000`.

---

### Step 2: Set Up Frontend (`client`)

1. Open a second terminal and navigate to the `client` directory:
   ```bash
   cd client
   npm install
   ```

2. Create `.env` file from the template:
   ```bash
   cp .env.example .env
   ```

3. Fill in your environment variables in `client/.env`:
   ```env
   VITE_API_URL=http://localhost:5000
   VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
   ```

4. Start the frontend development server:
   ```bash
   npm run dev
   ```
   Frontend will start on `http://localhost:5173`.

---

## API Reference

### Health Check
- **`GET /api/health`**
  - Public endpoint for uptime monitoring and load balancer health checks.
  - Returns: `{ "status": "ok", "timestamp": "...", "uptime": ... }`

### Authentication
- **`POST /api/auth/register`**
  - Public endpoint.
  - Body: `{ "name": "...", "email": "...", "password": "..." }`
  - Registers a new user with email/password and issues a JWT.

- **`POST /api/auth/login`**
  - Public endpoint.
  - Body: `{ "email": "...", "password": "..." }`
  - Authenticates a user and issues a JWT.

- **`POST /api/auth/google`**
  - Public endpoint.
  - Body: `{ "credential": "<Google-ID-Token>" }`
  - Validates token with Google Cloud, upserts user in MongoDB, and issues a JWT.
  - Returns: `{ "success": true, "token": "<JWT>", "user": { "id", "name", "email", "profileImage" } }`

- **`GET /api/auth/me`**
  - Protected endpoint (`Authorization: Bearer <JWT>`).
  - Returns currently authenticated user details.

### Tasks
- **`GET /api/tasks`**
  - Protected endpoint (`Authorization: Bearer <JWT>`).
  - Fetches all tasks belonging **strictly** to the authenticated user, sorted newest first.
  - Returns: `{ "success": true, "tasks": [...] }`

- **`POST /api/tasks`**
  - Protected endpoint (`Authorization: Bearer <JWT>`).
  - Body: `{ "title": "...", "description": "...", "status": "Planned" }`
  - Creates a new task bound to `req.user.id`.
  - Returns: `{ "success": true, "task": { ... } }`

- **`PATCH /api/tasks/:id/status`**
  - Protected endpoint (`Authorization: Bearer <JWT>`).
  - Body: `{ "status": "In Progress" }`
  - Validates ID and enum status, verifies ownership at database query level `{ _id: id, userId: req.user.id }`.
  - Returns: `{ "success": true, "task": { ... } }`

---

## Production Deployment

### 1. Backend on Render
1. Create a **Web Service** on Render connected to this repository.
2. Configure settings:
   - **Root Directory**: `server`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
3. Add Environment Variables in Render:
   - `NODE_ENV`: `production`
   - `MONGODB_URI`: `<Atlas Connection String>`
   - `GOOGLE_CLIENT_ID`: `<Google Client ID>`
   - `JWT_SECRET`: `<64-byte random hex string>`
   - `CLIENT_URL`: `<Your Vercel App URL>` (e.g. `https://taskflow.vercel.app`)

### 2. Frontend on Vercel
1. Import project into Vercel.
2. Select `client` as the **Root Directory**.
3. Framework Preset: **Vite**.
4. Configure Environment Variables:
   - `VITE_API_URL`: `https://your-render-service.onrender.com` (no trailing slash)
   - `VITE_GOOGLE_CLIENT_ID`: `<Google Client ID>`
5. Click **Deploy**.

### 3. Google Cloud Console Authorised Origins
In Google Cloud Console under Credentials:
- **Authorised JavaScript origins**:
  - `http://localhost:5173`
  - `https://your-frontend.vercel.app`
- **Authorised redirect URIs**:
  - `http://localhost:5173`
  - `https://your-frontend.vercel.app`

---

## Screenshots & Demonstration

> Add screenshots of the running application below (login page, Kanban board, task creation modal) and a short demo video or hosted deployment link.

| Screen | Description |
|---|---|
| Login / Register | Email & password auth plus Google Sign-In via GSI |
| Kanban Board | Three columns: Planned, In Progress, Complete |
| Create Task Modal | Title, optional description, status selector |
| Task Card | Inline status dropdown with optimistic update |

**Live Demo**: _(Add your deployed Vercel/Render URL here, e.g. https://taskflow.vercel.app)_

---

## Security Implementation Highlights

1. **Server-Side Token Verification**: The frontend passes only the Google ID token. The backend verifies the cryptographic signature with Google's public certificates via `google-auth-library` and confirms the audience matches `GOOGLE_CLIENT_ID`.
2. **Compound Query Isolation**: Every task mutation and read is isolated at the database level (`{ _id: taskId, userId: req.user.id }`). No user can access or alter another user's tasks.
3. **No Leakage 404s**: Unauthorized updates return 404 rather than 403, giving attackers zero insight into the existence of tasks belonging to others.
4. **Helmet & Rate Limiting**: HTTP headers secured with `helmet`; rate limiting protects both auth (20 req/15 min) and API (100 req/15 min) routes.
5. **No Exposed Secrets**: Client secrets and service keys are never embedded in client bundles or public commits.

---

## Testing & Known Limitations

### Testing Performed
- **Auth flows**: Register, login, Google Sign-In, JWT issuance, `/me` validation, logout, expired-token redirect
- **Task workflows**: Create task → appears in "Planned" column; update status → card moves to correct column; invalid status rejected by server
- **Error handling**: Malformed ObjectId returns 400; unauthenticated requests return 401; cross-user task access returns 404
- **Validation**: Empty/long title rejected; invalid status rejected; duplicate email rejected

### Known Limitations
- **JWT stored in localStorage**: Sufficient for this assessment; production apps typically use `httpOnly` cookies to mitigate XSS risk.
- **No offline support**: Requires an active network connection.
- **Single user per session**: No multi-tab synchronisation; refreshing loads the latest data from the backend.
- **No drag-and-drop**: Tasks are moved between columns via the status dropdown, not by dragging.
- **Google-only social login**: Google is the only OAuth provider; no GitHub, Microsoft, etc.
- **No pagination**: Task list is unpaginated (acceptable for the assessment scope).

---

## Code0 Usage Experience

Code0 (VS Code extension) was used throughout development to accelerate implementation, verify correctness, and refine code quality. Below are five specific development activities:

### Activity 1 — Scaffolded the MERN project structure
**How Code0 helped**: Generated the initial folder layout for `client/` (React + Vite + Tailwind) and `server/` (Express + Mongoose), including route/controller/model separation and boilerplate files such as `app.js`, `server.js`, `App.jsx`, and `main.jsx`.
**Independently verified**: Reviewed each generated file against the MERN stack requirements; confirmed Express v5, React 19, Tailwind v4, and React Router v7 versions matched the intended stack; verified route registration in `app.js` matched controller exports.
**Outcome**: A clean, structured monorepo with separate frontend and backend entry points, ready for environment configuration and development.

### Activity 2 — Implemented Google authentication and JWT flow
**How Code0 helped**: Drafted the `googleLogin` controller using `google-auth-library` (`OAuth2Client.verifyIdToken`), the `generateToken` utility (7-day expiry), and the `protect` middleware that verifies JWTs and attaches `req.user`.
**Independently verified**: Tested the `/api/auth/google` endpoint with a real Google ID token; confirmed tokens are signed with `JWT_SECRET`; verified that malformed/expired tokens return 401; confirmed the frontend Axios interceptor attaches `Authorization: Bearer <token>` automatically.
**Outcome**: Secure authentication where the backend never sees the Google client secret, and all task routes are protected by verified JWTs.

### Activity 3 — Built task CRUD with ownership enforcement
**How Code0 helped**: Generated the `Task` Mongoose schema (title max 200 chars, description max 1000 chars, status enum restricted to Planned/In Progress/Complete) and the `getTasks`, `createTask`, `updateTaskStatus` controllers.
**Independently verified**: Confirmed `userId` is always derived from `req.user.id` (never trusted from `req.body`); verified `{ _id, userId }` compound query prevents cross-user task access; tested that updating another user's task returns 404 (no information leakage).
**Outcome**: A task API where every read/write is scoped to the authenticated user, with schema-level validation on both client and server.

### Activity 4 — Connected React frontend to the Express API
**How Code0 helped**: Created the Axios instance (`src/services/api.js`) with base URL from `VITE_API_URL`, request interceptor for JWT attachment, and response interceptor for 401 auto-logout; built `AuthContext` and `useAuth` hook for session management.
**Independently verified**: Verified login/register/google login store the JWT in localStorage; confirmed protected routes redirect unauthenticated users to `/login`; tested that task creation and status updates reflect immediately on the Kanban board via optimistic UI.
**Outcome**: A fully functional full-stack flow from login → task creation → status update → persistence in MongoDB.

### Activity 5 — Reviewed code quality, validations, and error handling
**How Code0 helped**: Assisted in writing centralized `errorMiddleware` (Mongoose ValidationError, CastError, duplicate key 11000, JWT errors), client-side form validation in `CreateTaskModal` and `Login`/`Register`, and skeleton/empty/error UI states.
**Independently verified**: Triggered validation errors (empty title, invalid ObjectId, invalid status) and confirmed consistent JSON error responses; confirmed production mode suppresses stack traces; tested helmet headers and rate-limit headers are present.
**Outcome**: Production-grade error handling with safe client messages, detailed server-side logging, and no leaked internals.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Backend Framework | Express.js v5 |
| Frontend Framework | React 19 + Vite 8 |
| Styling | Tailwind CSS v4 |
| ODM / Database | Mongoose + MongoDB Atlas |
| Authentication | Google Identity Services (GSI) + `google-auth-library` + JWT |
| HTTP Client | Axios (with request/response interceptors) |
| Routing | React Router v7 |
| Icons | Lucide React |
| State | React Context API (`AuthContext`) |
| Deployment | Render (backend) + Vercel (frontend) |

---

## License

This project was created as part of the Frigga Cloud Labs Graduate Support Engineer Trainee technical assessment.