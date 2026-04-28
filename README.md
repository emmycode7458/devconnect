# DevConnect

A full-stack developer networking app — think mini LinkedIn for engineers. Built for the Abbey Mortgage Bank FullStack Engineer Challenge.

**GitHub Repo:** https://github.com/emmycode7458/devconnect
**Demo Video:** https://drive.google.com/drive/folders/1NrcwGu6KuTIkcpVjS6bGnXEIo47obpHe?usp=sharing

---

## Stack

| Layer | Tech |
|---|---|
| Backend | Node.js · Express · TypeScript |
| Frontend (Web) | React · TypeScript · Vite · TailwindCSS |
| Mobile | React Native · Expo |
| Database | PostgreSQL (Supabase) |
| Auth | JWT (access + refresh tokens) · bcrypt |

---

## Features

- **Authentication** — Register, login, logout with JWT access/refresh token rotation
- **Accounts** — Developer profiles with bio, skills, GitHub link, avatar
- **Relationships** — Follow/unfollow system with followers & following lists

---

## Quick Start

### Prerequisites
- Node.js 18+
- A free [Supabase](https://supabase.com) project

### 1. Database Setup

In your Supabase project → SQL Editor, run the contents of:
```
backend/src/db/schema.sql
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# Fill in .env with your Supabase URL, service key, and JWT secrets
npm run dev
# API running at http://localhost:4000
```

### 3. Frontend (Web)

```bash
cd frontend
npm install
# Vite proxy forwards /api → localhost:4000, no extra config needed
npm run dev
# App at http://localhost:5173
```

### 4. Mobile (Expo)

```bash
cd mobile
npm install --legacy-peer-deps
# For Android emulator: http://10.0.2.2:4000/api
# For iOS simulator:    http://localhost:4000/api
npx expo start
```

---

## API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| POST | `/api/auth/refresh` | Refresh tokens |
| GET | `/api/auth/me` | Get current user (protected) |

### Users _(all protected — Bearer token required)_
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users/explore` | List/search users |
| GET | `/api/users/:id` | Get user profile |
| PATCH | `/api/users/me/profile` | Update own profile |
| GET | `/api/users/:id/followers` | Get followers |
| GET | `/api/users/:id/following` | Get following |
| POST | `/api/users/:id/follow` | Follow a user |
| DELETE | `/api/users/:id/follow` | Unfollow a user |

---

## Project Structure

```
devconnect/
├── backend/
│   └── src/
│       ├── controllers/   # Request handlers
│       ├── services/      # Business logic
│       ├── repositories/  # Database queries (Supabase)
│       ├── middleware/    # Auth guard, error handler
│       ├── routes/        # Express routers
│       ├── db/            # Client, schema, migrations
│       └── types/         # Shared TypeScript types
├── frontend/
│   └── src/
│       ├── api/           # Axios client + endpoint wrappers
│       ├── context/       # AuthContext (React Context)
│       ├── pages/         # Login, Register, Explore, Profile, EditProfile
│       ├── components/    # Layout, UserCard
│       └── types/         # Shared types
└── mobile/
    ├── app/
    │   ├── auth/          # Login + Register screens
    │   └── main/          # Explore + Profile screens
    ├── api/               # Axios client (SecureStore tokens)
    └── context/           # AuthContext
```

---

## Environment Variables

### Backend `.env`
```env
PORT=4000
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_KEY=eyJ...
JWT_ACCESS_SECRET=your_random_secret
JWT_REFRESH_SECRET=your_other_random_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

### Mobile `.env`
```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:4000/api
```

---

## Health Check

Once the backend is running, verify it's working:
```
GET http://localhost:4000/health
```
Should return: `{ "status": "ok" }`
