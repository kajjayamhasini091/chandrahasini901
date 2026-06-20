# Task Management Application

A full-stack task manager: create, update, track, and delete tasks, with real user accounts and live updates across tabs/devices.

**Stack:** React (Vite) · Node.js / Express · MongoDB (Mongoose) · JWT auth · Socket.IO

## Features

- **Authentication** — signup/login with hashed passwords (bcrypt) and JWT-based sessions
- **Task CRUD** — create, edit, delete, and change status (To Do / In Progress / Done) and priority (Low/Medium/High)
- **Real-time updates** — changes made in one tab/device appear instantly in any other open session for the same user, via Socket.IO
- **Search & filter** — filter the board by priority, search by title
- **Responsive** — works down to mobile screen widths
- **Per-user data isolation** — every task is scoped to its owner; the API never returns another user's tasks

## Project structure

```
task-manager/
├── backend/          Express API + MongoDB models + Socket.IO server
│   └── src/
│       ├── config/       database connection
│       ├── middleware/    JWT auth guard, error handler
│       ├── models/        User, Task (Mongoose schemas)
│       ├── routes/        /api/auth, /api/tasks
│       ├── app.js         Express app (routes, middleware)
│       ├── server.js      entry point (HTTP server + Socket.IO)
│       └── socket.js      Socket.IO auth + per-user rooms
└── frontend/         React app (Vite)
    └── src/
        ├── api/           axios client + auth/task API calls
        ├── components/    TaskCard, TaskFormModal, Navbar, ProtectedRoute
        ├── context/       AuthProvider, SocketProvider
        ├── hooks/         useAuth, useSocket
        ├── pages/         LoginPage, SignupPage, DashboardPage
        └── App.jsx        routes
```

## Prerequisites

- Node.js 18+
- A MongoDB database — either:
  - **Local**: install MongoDB Community Server and run it (`mongod`), or
  - **Cloud**: a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster (recommended if you don't want to install MongoDB locally — takes about 5 minutes to set up)

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and fill in:
- `MONGO_URI` — your MongoDB connection string
- `JWT_SECRET` — replace with any long random string (used to sign login tokens)

Then start the API:

```bash
npm run dev      # auto-restarts on file changes (uses nodemon)
# or
npm start        # plain node, no auto-restart
```

The API runs on **http://localhost:5000** by default. Visit `http://localhost:5000/api/health` to confirm it's up.

### 2. Frontend

In a separate terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The app runs on **http://localhost:5173** by default. Open it, sign up for an account, and start adding tasks.

### 3. Try real-time sync

Open the app in two browser tabs (or two devices) logged in as the same user. Create, edit, or delete a task in one tab — it updates in the other tab instantly, no refresh needed.

## Building for production

```bash
cd frontend
npm run build
```

This outputs static files to `frontend/dist/`, which you can deploy to Netlify, Vercel, or any static host. Point `VITE_API_URL` (in `frontend/.env`) at your deployed backend URL before building.

The backend can be deployed to any Node hosting platform (Render, Railway, Fly.io, etc.) — just set the same environment variables from `.env.example` there, using a production MongoDB Atlas connection string.

## API reference

All `/api/tasks` routes require an `Authorization: Bearer <token>` header.

| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/signup` | Create an account — body: `{ name, email, password }` |
| POST | `/api/auth/login` | Log in — body: `{ email, password }` |
| GET | `/api/auth/me` | Get the current logged-in user |
| GET | `/api/tasks` | List the current user's tasks (supports `?status=`, `?priority=`, `?search=`) |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| PATCH | `/api/tasks/:id/status` | Update just the status |
| DELETE | `/api/tasks/:id` | Delete a task |

## Notes for the project write-up

This satisfies the brief's required and optional features:
- ✅ User authentication & authorization (JWT, password hashing, protected routes)
- ✅ Full CRUD for tasks
- ✅ Real-time updates via WebSockets (Socket.IO), scoped per-user
- ✅ Responsive design (tested down to ~360px width)
