# 📅 Google Calendar Fullstack Application

A fullstack TypeScript application for managing Google Calendar events, built with React, Express, PostgreSQL, and Prisma.

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Quick Start - 5 Minutes](#-quick-start---5-minutes)
- [Detailed Setup](#-detailed-setup)
- [Project Structure](#-project-structure)
- [How It Works](#-how-it-works)
- [API Documentation](#-api-documentation)
- [Troubleshooting](#-troubleshooting)
- [Production Deployment](#-production-deployment)

---

## ✨ Features

### 🎨 Frontend
- ✅ **Google OAuth** login
- ✅ **Auth Context** - Centralized auth state management
- ✅ **View events** (1, 7, or 30 days)
- ✅ **Grouping** by days (1-7 days) or weeks (30 days)
- ✅ **Create events** with smart validation
- ✅ **Auto-sync** with Google Calendar
- ✅ **Automatic token refresh** - Seamless UX
- ✅ **Modern UI** with shadcn/ui components
- ✅ **Custom fetch helper** - NO npm packages
- ✅ **24-hour time format** - Croatian locale

### 🔧 Backend
- ✅ **Google OAuth 2.0** integration
- ✅ **JWT authentication** with HttpOnly cookies
- ✅ **PostgreSQL** database with Prisma ORM
- ✅ **RESTful API**
- ✅ **Auto-sync** with Google Calendar (6 months back/forward)
- ✅ **Event creation** in Google Calendar
- ✅ **Token refresh** mechanism
- ✅ **Delete events** when removed from Google Calendar

---

## 🛠️ Tech Stack

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Express | 4.21.2 | Web framework |
| TypeScript | 5.7.2 | Type safety |
| Prisma | 5.22.0 | ORM |
| PostgreSQL | 16 | Database |
| Google APIs | 144.0.0 | Calendar & OAuth |
| jsonwebtoken | 9.0.2 | JWT auth |

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18 | UI library |
| TypeScript | 5.9 | Type safety |
| Vite | 7.2 | Build tool |
| Tailwind CSS | 3.4 | Styling |
| shadcn/ui | - | UI components |
| React Router | 7.13 | Routing |
| date-fns | 4.1 | Date formatting |

---

## 🚀 Quick Start - 5 Minutes

### Prerequisites

- **Node.js** v18+ installed
- **PostgreSQL** (Docker recommended)
- **Google account**

### 1. Clone and Install

```bash
cd GoogleCalendar

# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. PostgreSQL (Docker)

```bash
docker run --name postgres-calendar -e POSTGRES_PASSWORD=mypassword -e POSTGRES_DB=google_calendar_db -p 5432:5432 -d postgres:16
```

### 3. Google Cloud Console

1. Go to https://console.cloud.google.com/
2. Create project
3. Enable **Google Calendar API**
4. OAuth consent screen:
   - User Type: **External**
   - Add scopes: `calendar`, `email`, `profile`
   - Add **test users**: your Gmail
5. Credentials → OAuth Client ID:
   - Type: **Web application**
   - Redirect URI: `http://localhost:5000/api/auth/google/callback`
   - Copy **Client ID** and **Client Secret**

### 4. Backend .env

Create `backend/.env`:

```env
DATABASE_URL="postgresql://postgres:mypassword@localhost:5432/google_calendar_db?schema=public"
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"
GOOGLE_REDIRECT_URI="http://localhost:5000/api/auth/google/callback"
JWT_ACCESS_SECRET="random-string-32-characters-minimum"
JWT_REFRESH_SECRET="random-string-32-characters-minimum"
PORT=5000
FRONTEND_URL="http://localhost:3000"
```

### 5. Database Migrations

```bash
cd backend
npm run prisma:generate
npm run prisma:migrate
# Enter: init
```

### 6. Start Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev
# Should see: "Server is running on port 5000"

# Terminal 2 - Frontend
cd frontend
npm run dev
# Should see: "Local: http://localhost:3000/"
```

### 7. Test!

```
1. Open http://localhost:3000
2. Click "Sign in with Google"
3. Authorize app
4. View your events!
```

---

## 📚 Detailed Setup

For detailed instructions see:

- **[Backend README](./backend/README.md)** - Backend setup, API documentation, troubleshooting
- **[Frontend README](./frontend/README.md)** - Frontend setup, components, deployment
- **[Setup Guide](./SETUP_GUIDE.md)** - Step-by-step complete setup guide
- **[Migration Guide](./MIGRATION_GUIDE.md)** - Database migrations guide
- **[Environment Variables](./ENV_VARIABLES.md)** - All env vars explained

---

## 📁 Project Structure

```
GoogleCalendar/
│
├── backend/                          # Express API
│   ├── prisma/
│   │   ├── schema.prisma            # Database schema
│   │   └── migrations/              # Database migrations
│   ├── src/
│   │   ├── config/                  # Google OAuth, Prisma
│   │   ├── controllers/             # Auth, Events logic
│   │   ├── middleware/              # Auth middleware
│   │   ├── routes/                  # API routes
│   │   ├── services/                # Google Calendar service
│   │   ├── utils/                   # JWT utilities
│   │   └── index.ts                 # Entry point
│   ├── .env                         # Environment variables (gitignored)
│   ├── .env.example                 # Template
│   ├── package.json
│   └── README.md                    # Backend documentation
│
├── frontend/                         # React SPA
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                  # shadcn/ui components
│   │   │   ├── CreateEventDialog.tsx
│   │   │   └── EventsList.tsx
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx      # Auth state management
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   └── DashboardPage.tsx
│   │   ├── lib/
│   │   │   ├── api.ts               # Custom fetch helper
│   │   │   └── utils.ts
│   │   ├── App.tsx                  # Routing + AuthProvider
│   │   └── main.tsx
│   ├── package.json
│   ├── AUTH_CONTEXT.md              # Auth Context docs
│   └── README.md                    # Frontend documentation
│
├── .gitignore
├── README.md                         # ← This file
├── SETUP_GUIDE.md                   # Complete setup guide
├── MIGRATION_GUIDE.md               # Database migrations guide
└── ENV_VARIABLES.md                 # Environment variables guide
```

---

## 🔄 How It Works

### 1. Authentication Flow

```
User → Frontend: Click "Sign in with Google"
Frontend → Backend: GET /api/auth/google
Backend → Frontend: OAuth URL
Frontend → Google: Redirect to OAuth
Google → User: Show consent screen
User → Google: Authorize app
Google → Backend: Redirect with code
Backend → Google: Exchange code for tokens
Google → Backend: Access + Refresh tokens
Backend → Database: Store user and tokens
Backend → Google Calendar: Fetch events (6 months)
Backend → Database: Store events
Backend → Backend: Generate JWT tokens
Backend → Frontend: Set HttpOnly cookies + redirect
Frontend → Backend: GET /api/auth/me (with cookies)
Backend → Frontend: User data
Frontend → User: Show dashboard
```

### 2. Token Refresh Flow

```
User makes API call → accessToken expired (15 min)
  ↓
Backend returns: { error: 'Token expired', code: 'TOKEN_EXPIRED' }
  ↓
Frontend automatically:
  1. Calls POST /auth/refresh (with refreshToken cookie)
  2. Backend verifies refreshToken
  3. Backend sets new accessToken cookie
  4. Frontend retries original request
  ↓
✅ Success - User doesn't notice anything!
```

### 3. Events Sync Flow

```
User opens dashboard / changes date range / clicks Refresh
  ↓
Frontend: GET /api/events?days=7
  ↓
Backend:
  1. Fetch all events from Google Calendar (6 months)
  2. Upsert events in database (add new, update existing)
  3. Delete events that no longer exist in Google Calendar
  4. Query database (filter: next N days)
  5. Return filtered events to frontend
  ↓
Frontend displays fresh events
```

---

## 📡 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/auth/google` | Get OAuth URL | ❌ |
| GET | `/api/auth/google/callback` | OAuth callback handler | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ Cookie |
| POST | `/api/auth/refresh` | Refresh access token | ✅ Refresh Cookie |
| POST | `/api/auth/logout` | Logout (clear cookies) | ✅ Cookie |

### Events Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/events?days=7` | Get events (auto-syncs!) | ✅ Cookie |
| POST | `/api/events` | Create new event | ✅ Cookie |

### Error Codes

| Code | Meaning | Frontend Action |
|------|---------|-----------------|
| `TOKEN_EXPIRED` | Access token expired | Auto refresh |
| `NO_ACCESS_TOKEN` | No access token | Auto refresh |
| `INVALID_TOKEN` | Token invalid | Auto refresh |
| `REFRESH_TOKEN_EXPIRED` | Refresh token expired | Redirect to login |
| `NO_REFRESH_TOKEN` | No refresh token | Redirect to login |

---

## 🚨 Troubleshooting

### ❌ "Can't reach database"

**Solution:**
```bash
# Check Docker
docker ps
# Start PostgreSQL
docker start postgres-calendar
```

### ❌ "Client ID is empty"

**Cause:** `.env` not loaded

**Solution:**
1. Check `backend/.env` exists
2. Restart backend server
3. Check syntax: `KEY=value` (no spaces)

### ❌ "Insufficient Permission" (Google)

**Cause:** Calendar scope not added or old token

**Solution:**
1. Google Cloud Console → OAuth consent screen → Scopes
2. Add: `https://www.googleapis.com/auth/calendar`
3. Go to: https://myaccount.google.com/permissions
4. Remove access for "Calendar App"
5. Login again

### ❌ "Access blocked: App not verified"

**Cause:** App in "Testing" mode

**Solution:**
1. Google Cloud Console → OAuth consent screen
2. Add your email to **Test users**

### ❌ "Network Error" (Frontend)

**Solution:**
1. Check backend is running: `curl http://localhost:5000/health`
2. Check CORS settings
3. Clear cookies and try again

### ❌ Event doesn't disappear after deleting in Google Calendar

**Solution:**
Click **Refresh** button in app - automatically syncs with Google Calendar!

---

## 🌐 Environment Variables

### Backend `.env`

```env
# Database
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"

# Google OAuth (from Google Cloud Console → Credentials)
GOOGLE_CLIENT_ID="*****.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-*****"
GOOGLE_REDIRECT_URI="http://localhost:5000/api/auth/google/callback"

# JWT Secrets (generate random strings - min 32 chars)
JWT_ACCESS_SECRET="****"
JWT_REFRESH_SECRET="****"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"

# Server
PORT=5000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL="http://localhost:3000"
```

See **[ENV_VARIABLES.md](./ENV_VARIABLES.md)** for detailed explanation.

---

## 🚢 Production Deployment

### Backend

**Options:**
- Railway (easiest)
- Render (free tier)
- Heroku (classic)
- VPS (full control)

**Checklist:**
- [ ] `NODE_ENV=production`
- [ ] PostgreSQL (managed service)
- [ ] Update `GOOGLE_REDIRECT_URI` to production URL
- [ ] Update `FRONTEND_URL` to production URL
- [ ] Strong JWT secrets (64+ chars)
- [ ] HTTPS/SSL enabled
- [ ] Rate limiting
- [ ] Monitoring (Sentry)

### Frontend

**Options:**
- Vercel (recommended)
- Netlify
- AWS S3 + CloudFront
- GitHub Pages

**Build:**
```bash
cd frontend
npm run build
# Upload dist/ folder
```

**Environment:**
```
VITE_API_BASE_URL=https://your-backend.com/api
```

---

## 🔐 Security Features

1. **HttpOnly Cookies** - XSS protection
2. **SameSite Cookies** - CSRF protection
3. **JWT Tokens** - Secure auth
4. **CORS Restrictions** - Only allowed origins
5. **Token Expiry** - Access token 15 min, Refresh 7 days
6. **Input Validation** - All inputs validated
7. **SQL Injection Protection** - Prisma ORM

---

## 📊 Database Schema

### Users Table
```sql
CREATE TABLE "User" (
  id            TEXT PRIMARY KEY DEFAULT uuid_generate_v4(),
  email         TEXT UNIQUE NOT NULL,
  name          TEXT,
  googleId      TEXT UNIQUE NOT NULL,
  accessToken   TEXT NOT NULL,
  refreshToken  TEXT NOT NULL,
  createdAt     TIMESTAMP DEFAULT NOW(),
  updatedAt     TIMESTAMP DEFAULT NOW()
);
```

### Events Table
```sql
CREATE TABLE "Event" (
  id          TEXT PRIMARY KEY DEFAULT uuid_generate_v4(),
  googleId    TEXT UNIQUE NOT NULL,
  summary     TEXT NOT NULL,
  description TEXT,
  startTime   TIMESTAMP NOT NULL,
  endTime     TIMESTAMP NOT NULL,
  userId      TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  createdAt   TIMESTAMP DEFAULT NOW(),
  updatedAt   TIMESTAMP DEFAULT NOW()
);
```

---

## 🧪 Testing

### Manual Testing Checklist

**Authentication:**
- [ ] Login with Google OAuth
- [ ] Auto-redirect to dashboard if logged in
- [ ] Auto-redirect to login if not logged in
- [ ] Token auto-refresh (after 15 min)
- [ ] Logout functionality

**Events:**
- [ ] View events (1, 7, 30 days)
- [ ] Events grouped by days/weeks
- [ ] Create new event with validation
- [ ] Event appears in Google Calendar
- [ ] Refresh syncs events
- [ ] Deleted event in Google Calendar disappears after refresh

**UI/UX:**
- [ ] Loading states
- [ ] Error messages
- [ ] Responsive design (mobile/tablet/desktop)
- [ ] Description truncation with tooltip
- [ ] 24-hour time format

---

## 📝 Scripts

### Backend
```bash
npm run dev              # Development server (nodemon)
npm run build           # Build TypeScript
npm start               # Production server
npm run prisma:generate  # Generate Prisma Client
npm run prisma:migrate   # Run migrations
npm run prisma:studio    # Open Prisma Studio GUI
```

### Frontend
```bash
npm run dev     # Development server (Vite)
npm run build   # Production build
npm run preview # Preview production build
npm run lint    # Run ESLint
```

---

## 🤝 Contributing

1. Fork repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 📄 License

MIT

---

## 🆘 Support

For help and questions:

1. Check **[Backend README](./backend/README.md)** for backend issues
2. Check **[Frontend README](./frontend/README.md)** for frontend issues
3. See [Troubleshooting](#-troubleshooting) section
4. Check browser console and Network tab

---

## 🎯 Requirements Fulfilled

This project fulfills all requirements:

- ✅ Google OAuth login with redirect
- ✅ Store access/refresh tokens (HttpOnly cookies)
- ✅ Fetch events (6 months back/forward)
- ✅ Display events in list format
- ✅ Show name, start time, end time
- ✅ Sort by start time
- ✅ Group by days
- ✅ Default view: 7 days
- ✅ Options: 1, 7, 30 days
- ✅ For 30 days: group by week
- ✅ Refresh button
- ✅ Create new events
- ✅ Simple form (name, date, times)
- ✅ Clean and structured code
- ✅ README with instructions
- ✅ Production-ready

**Plus additional features:**
- ✅ Automatic token refresh
- ✅ Auth Context
- ✅ Custom fetch helper (NO npm packages!)
- ✅ Smart form validation
- ✅ Auto-sync with Google Calendar
- ✅ Delete removed events

---

**Built with ❤️ using TypeScript, React, Express, PostgreSQL & Prisma** 🚀

**Happy Coding!** 💻✨
