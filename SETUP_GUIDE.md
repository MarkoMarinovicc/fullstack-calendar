# 🚀 Complete Setup Guide - Google Calendar App

Step-by-step guide from zero to running application in 30 minutes.

---

## 📋 Table of Contents

1. [Prerequisites](#-prerequisites)
2. [PostgreSQL Setup](#-postgresql-setup)
3. [Google Cloud Console Setup](#-google-cloud-console-setup)
4. [Backend Setup](#-backend-setup)
5. [Frontend Setup](#-frontend-setup)
6. [First Run](#-first-run)
7. [Verification](#-verification)
8. [Common Issues](#-common-issues)

---

## ✅ Prerequisites

### Required Software

| Software | Version | Download |
|----------|---------|----------|
| **Node.js** | 18+ | https://nodejs.org/ |
| **npm** | 9+ | Comes with Node.js |
| **Docker Desktop** | Latest | https://www.docker.com/products/docker-desktop/ |
| **Git** | Latest | https://git-scm.com/ |

### Verify Installation

```bash
# Node.js version
node -v
# Should show: v18.x.x or higher

# npm version
npm -v
# Should show: 9.x.x or higher

# Docker version
docker -v
# Should show: Docker version 20.x.x or higher
```

### Optional (Useful)

- **PostgreSQL client** (for manual database access): https://www.postgresql.org/download/
- **Postman** (for API testing): https://www.postman.com/downloads/
- **VS Code** (recommended editor): https://code.visualstudio.com/

---

## 🐘 PostgreSQL Setup

### Option 1: Docker (Recommended)

**Why Docker?**
- ✅ Easy setup
- ✅ No installation mess
- ✅ Easy to delete
- ✅ Isolated environment

**1. Start Docker Desktop**

Open Docker Desktop application and wait until it's running.

**2. Run PostgreSQL Container**

```bash
docker run --name postgres-calendar -e POSTGRES_PASSWORD=mypassword -e POSTGRES_DB=google_calendar_db -p 5432:5432 -d postgres:16
```

**Explanation:**
- `--name postgres-calendar`: Container name
- `-e POSTGRES_PASSWORD=mypassword`: Database password
- `-e POSTGRES_DB=google_calendar_db`: Database name
- `-p 5432:5432`: Port (host:container)
- `-d`: Run in background
- `postgres:16`: PostgreSQL version 16

**3. Verify**

```bash
docker ps
```

Should show:
```
CONTAINER ID   IMAGE         STATUS         PORTS                    NAMES
abc123def456   postgres:16   Up 2 minutes   0.0.0.0:5432->5432/tcp   postgres-calendar
```

**4. Useful Commands**

```bash
# Stop container
docker stop postgres-calendar

# Start container
docker start postgres-calendar

# View logs
docker logs postgres-calendar

# Remove container (⚠️ deletes data!)
docker rm -f postgres-calendar
```

---

### Option 2: Cloud Database (Alternative)

**Free options:**
- **Neon.tech** (PostgreSQL): https://neon.tech/ (free 500MB)
- **Supabase** (PostgreSQL): https://supabase.com/ (free 500MB)
- **ElephantSQL** (PostgreSQL): https://www.elephantsql.com/ (free 20MB)

**After creating:**
1. Copy connection string (looks like: `postgres://user:pass@host:port/database`)
2. Use this in `DATABASE_URL` (next section)

---

## ☁️ Google Cloud Console Setup

### Step 1: Create Project

1. Go to: https://console.cloud.google.com/
2. Click **"Select a project"** (top left)
3. Click **"NEW PROJECT"**
4. Enter name: `Calendar App` (or any name)
5. Click **"CREATE"**
6. Wait ~30 seconds for project creation

---

### Step 2: Enable Google Calendar API

1. Go to: https://console.cloud.google.com/apis/library
2. Make sure your project is selected (top left)
3. Search: **"Google Calendar API"**
4. Click on it
5. Click **"ENABLE"**
6. Wait ~10 seconds

**Verify:**
- Go to: https://console.cloud.google.com/apis/dashboard
- Should see "Google Calendar API" in list

---

### Step 3: Configure OAuth Consent Screen

**Important: This step is required before creating credentials!**

1. Go to: https://console.cloud.google.com/apis/credentials/consent
2. If asked, select **"External"** user type
3. Click **"CREATE"**

**App information:**
- **App name:** `Calendar App` (or your choice)
- **User support email:** Your Gmail address
- **Developer contact email:** Your Gmail address

**Click "SAVE AND CONTINUE"**

**Scopes:**
1. Click **"ADD OR REMOVE SCOPES"**
2. Filter: `calendar`
3. Check: `https://www.googleapis.com/auth/calendar`
4. Filter: `userinfo`
5. Check: `https://www.googleapis.com/auth/userinfo.email`
6. Check: `https://www.googleapis.com/auth/userinfo.profile`
7. Click **"UPDATE"**
8. Click **"SAVE AND CONTINUE"**

**Test users:**
1. Click **"ADD USERS"**
2. Enter your Gmail address (the one you'll use to log in)
3. Click **"ADD"**
4. Click **"SAVE AND CONTINUE"**

**Summary:**
- Review information
- Click **"BACK TO DASHBOARD"**

---

### Step 4: Create OAuth Credentials

1. Go to: https://console.cloud.google.com/apis/credentials
2. Click **"+ CREATE CREDENTIALS"**
3. Select **"OAuth client ID"**

**Application type:**
- Select **"Web application"**

**Name:**
- Enter: `Calendar Web Client`

**Authorized redirect URIs:**
1. Click **"+ ADD URI"**
2. Enter: `http://localhost:5000/api/auth/google/callback`
3. Click **"CREATE"**

**Copy credentials:**
- **Client ID:** `324345380407-xxxxx.apps.googleusercontent.com`
- **Client Secret:** `GOCSPX-xxxxx`
- ⚠️ **IMPORTANT:** Save these! You'll need them soon.

---

### Step 5: Verification (Important!)

If you see error: **"Access blocked: App not verified"**

**Solution:**
1. Go to OAuth consent screen
2. Under **"Test users"**, add your Gmail address
3. Save

**For production:**
- Submit app for verification (takes weeks)
- OR: Keep in "Testing" mode (max 100 test users)

---

## 🔧 Backend Setup

### 1. Navigate to Backend

```bash
cd GoogleCalendar/backend
```

### 2. Install Dependencies

```bash
npm install
```

**Expected output:**
```
added 245 packages, and audited 246 packages in 15s
```

### 3. Create .env File

Create file: `backend/.env`

```env
# Database URL (PostgreSQL)
DATABASE_URL="postgresql://postgres:mypassword@localhost:5432/google_calendar_db?schema=public"

# Google OAuth (from Google Cloud Console)
GOOGLE_CLIENT_ID="324345380407-xxxxx.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-xxxxx"
GOOGLE_REDIRECT_URI="http://localhost:5000/api/auth/google/callback"

# JWT Secrets (generate random strings - min 32 characters)
JWT_ACCESS_SECRET="your-random-secret-key-minimum-32-characters-long"
JWT_REFRESH_SECRET="another-random-secret-key-minimum-32-characters-long"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL="http://localhost:3000"
```

**⚠️ Replace:**
- `GOOGLE_CLIENT_ID`: Your Client ID from Step 4
- `GOOGLE_CLIENT_SECRET`: Your Client Secret from Step 4
- `JWT_ACCESS_SECRET`: Random string (min 32 chars)
- `JWT_REFRESH_SECRET`: Different random string (min 32 chars)

**Generate JWT Secrets:**

```bash
# Linux/Mac
openssl rand -base64 32

# Windows PowerShell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))

# Or use: https://randomkeygen.com/
```

---

### 4. Generate Prisma Client

```bash
npm run prisma:generate
```

**Expected output:**
```
✔ Generated Prisma Client
```

---

### 5. Run Database Migrations

```bash
npm run prisma:migrate dev
```

**When prompted for name, enter:** `init`

**Expected output:**
```
✔ Generated Prisma Client
✔ Applied migration: 20240101120000_init

Your database is now in sync with your schema.
```

---

### 6. Start Backend Server

```bash
npm run dev
```

**Expected output:**
```
[nodemon] starting `ts-node src/index.ts`
Server is running on port 5000
```

**✅ Backend is ready!**

**Keep this terminal open!**

---

## 💻 Frontend Setup

**Open NEW terminal window!**

### 1. Navigate to Frontend

```bash
cd GoogleCalendar/frontend
```

### 2. Install Dependencies

```bash
npm install
```

**Expected output:**
```
added 312 packages, and audited 313 packages in 20s
```

### 3. Create .env File (Optional)

If backend is NOT on `http://localhost:5000`:

Create file: `frontend/.env`

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

**For default setup, this is NOT needed!**

---

### 4. Start Frontend Server

```bash
npm run dev
```

**Expected output:**
```
  VITE v7.2.0  ready in 245 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

**✅ Frontend is ready!**

**Keep this terminal open too!**

---

## 🎯 First Run

### 1. Open Application

Open browser: http://localhost:3000/

Should see: **Login page with "Sign in with Google" button**

---

### 2. Login with Google

1. Click **"Sign in with Google"**
2. Select your Google account
3. If prompted: **"This app hasn't been verified"**
   - Click **"Advanced"**
   - Click **"Go to Calendar App (unsafe)"**
4. Review permissions:
   - View and manage your Google Calendar
   - View your email address
   - View your profile information
5. Click **"Allow"**

---

### 3. Dashboard

After successful login, you should see:
- **Your name** at the top
- **Date range selector** (1, 7, 30 days)
- **Refresh button**
- **Create Event button**
- **List of your upcoming events** (if any)

---

## ✅ Verification

### Backend Health Check

**Terminal 1 should show:**
```
Server is running on port 5000
```

**Test endpoint:**
```bash
curl http://localhost:5000/health
```

**Expected response:**
```json
{"status":"ok"}
```

---

### Frontend Check

**Terminal 2 should show:**
```
➜  Local:   http://localhost:3000/
```

**Open:** http://localhost:3000/

**Should display:** Login page or Dashboard (if already logged in)

---

### Database Check

**View database with Prisma Studio:**

```bash
# In backend directory
cd backend
npm run prisma:studio
```

**Opens:** http://localhost:5555

**Should see:**
- `User` table with your user data
- `Event` table with your Google Calendar events

---

### Google Calendar Sync Test

1. **In dashboard:** Click "Create Event"
2. Fill form:
   - **Summary:** "Test Event"
   - **Date:** Tomorrow
   - **Start Time:** 10:00
   - **End Time:** 11:00
3. Click **"Create Event"**
4. **Verify:** Open Google Calendar (https://calendar.google.com/)
5. **Should see:** "Test Event" in your calendar!

---

## 🚨 Common Issues

### ❌ "Can't reach database server"

**Error message:**
```
Error: P1001: Can't reach database server at `localhost:5432`
```

**Solution:**
```bash
# Check if Docker is running
docker ps

# If PostgreSQL container is not running
docker start postgres-calendar

# If container doesn't exist
docker run --name postgres-calendar -e POSTGRES_PASSWORD=mypassword -e POSTGRES_DB=google_calendar_db -p 5432:5432 -d postgres:16
```

---

### ❌ "EADDRINUSE: Port 5000 already in use"

**Solution:**

**Windows:**
```bash
# Find process on port 5000
netstat -ano | findstr :5000

# Kill process (replace PID)
taskkill /PID <PID> /F
```

**Mac/Linux:**
```bash
# Find process on port 5000
lsof -i :5000

# Kill process (replace PID)
kill -9 <PID>
```

**OR change port:**

Edit `backend/.env`:
```env
PORT=5001
```

And `backend/src/index.ts`:
```typescript
const PORT = process.env.PORT || 5001;
```

---

### ❌ "redirect_uri_mismatch"

**Error message:**
```
Error 400: redirect_uri_mismatch
```

**Solution:**
1. Go to: https://console.cloud.google.com/apis/credentials
2. Click on your OAuth client
3. Under **"Authorized redirect URIs"**, verify:
   - `http://localhost:5000/api/auth/google/callback`
4. Must match EXACTLY (no trailing slash!)
5. Save changes
6. Wait 5 minutes for Google to update
7. Try login again

---

### ❌ "Access blocked: App not verified"

**Solution:**
1. Go to: https://console.cloud.google.com/apis/credentials/consent
2. Scroll to **"Test users"** section
3. Click **"+ ADD USERS"**
4. Enter your Gmail address
5. Click **"SAVE"**
6. Try login again

---

### ❌ "Insufficient Permission" (Google Calendar API)

**Error in backend terminal:**
```
Error fetching events: Insufficient Permission
```

**Solution:**

**1. Add Calendar Scope:**
- Go to: https://console.cloud.google.com/apis/credentials/consent
- Click **"EDIT APP"**
- Go to **"Scopes"** section
- Click **"ADD OR REMOVE SCOPES"**
- Search: `calendar`
- Check: `https://www.googleapis.com/auth/calendar`
- Click **"UPDATE"** and **"SAVE AND CONTINUE"**

**2. Revoke old token:**
- Go to: https://myaccount.google.com/permissions
- Find **"Calendar App"**
- Click **"Remove access"**

**3. Login again:**
- Open: http://localhost:3000/
- Click **"Sign in with Google"**
- Authorize again

---

### ❌ Frontend shows "Network Error"

**Solution:**

**1. Check backend is running:**
```bash
curl http://localhost:5000/health
```

**2. Check CORS settings:**

`backend/src/index.ts`:
```typescript
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

**3. Clear cookies:**
- Open browser DevTools (F12)
- Application → Cookies
- Delete all `localhost` cookies
- Refresh page

---

### ❌ TypeScript compilation errors

**Error:**
```
TSError: ⨯ Unable to compile TypeScript
```

**Solution:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Regenerate Prisma Client
npm run prisma:generate
```

---

### ❌ "Client ID is empty"

**Error in backend terminal:**
```
Error: Client ID is empty
```

**Solution:**

**1. Check `.env` file exists:**
```bash
# In backend directory
ls -la | grep .env
# Should show: .env
```

**2. Check `.env` content:**
```bash
cat .env
```

**3. Verify format (NO spaces!):**
```env
GOOGLE_CLIENT_ID=your-client-id
# NOT:
GOOGLE_CLIENT_ID = your-client-id
```

**4. Restart backend:**
```bash
# Press Ctrl+C to stop
npm run dev
```

---

## 📊 Project Status Checklist

After setup, verify all items:

### Backend
- [ ] PostgreSQL container running (`docker ps`)
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file configured
- [ ] Prisma Client generated (`npm run prisma:generate`)
- [ ] Migrations applied (`npm run prisma:migrate dev`)
- [ ] Server running (`npm run dev`)
- [ ] Health check works (`curl http://localhost:5000/health`)

### Frontend
- [ ] Dependencies installed (`npm install`)
- [ ] Server running (`npm run dev`)
- [ ] Accessible at `http://localhost:3000`
- [ ] Login page loads

### Google Cloud
- [ ] Project created
- [ ] Calendar API enabled
- [ ] OAuth consent screen configured
- [ ] Scopes added (calendar, email, profile)
- [ ] Test user added (your Gmail)
- [ ] OAuth Client ID created
- [ ] Redirect URI configured (`http://localhost:5000/api/auth/google/callback`)

### Authentication
- [ ] Can click "Sign in with Google"
- [ ] Can authorize app
- [ ] Redirected to dashboard
- [ ] User data displays
- [ ] Events load

---

## 🎓 Next Steps

### Learn the Application

1. **Create events:** Test event creation form
2. **View events:** Try different date ranges (1, 7, 30 days)
3. **Refresh:** Test sync with Google Calendar
4. **Explore code:** Read backend and frontend READMEs

### Customize

1. **Change styling:** Edit Tailwind classes in components
2. **Add features:** See TODOs in code
3. **Modify schema:** Add new fields to Prisma models

### Deploy

1. **Read production guide:** See [Production Deployment](./README.md#-production-deployment)
2. **Choose hosting:** Vercel (frontend), Railway (backend)
3. **Update .env:** Use production values

---

## 📚 Documentation

- **[Main README](./README.md)** - Project overview
- **[Backend README](./backend/README.md)** - Backend documentation
- **[Frontend README](./frontend/README.md)** - Frontend documentation
- **[Migration Guide](./MIGRATION_GUIDE.md)** - Database migrations
- **[Environment Variables](./ENV_VARIABLES.md)** - All env vars explained

---

## 🆘 Getting Help

1. **Check terminal for errors** (backend and frontend)
2. **Check browser console** (F12 → Console)
3. **Review troubleshooting** (above)
4. **Check Google Cloud Console** for OAuth errors
5. **View Prisma Studio** for database state

---

## 🎉 Success!

If you've reached this point:

✅ Backend running on port 5000
✅ Frontend running on port 3000
✅ PostgreSQL database setup
✅ Google OAuth working
✅ Can view and create events

**Congratulations! Your Google Calendar app is ready!** 🚀

**Total setup time: ~30 minutes** ⏱️

---

**Happy Coding!** 💻✨
