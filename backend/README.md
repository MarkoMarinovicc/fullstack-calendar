# Google Calendar Backend

Express + TypeScript + Prisma backend with Google OAuth authentication and Calendar API integration.

## 📋 Tech Stack

- **Express** 4.21.2 - Web framework
- **TypeScript** 5.7.2 - Type safety
- **Prisma** 5.22.0 - ORM
- **PostgreSQL** - Database

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Setup PostgreSQL Database

**Docker**

```powershell
docker run --name postgres-calendar -e POSTGRES_PASSWORD=mypassword -e POSTGRES_DB=google_calendar_db -p 5432:5432 -d postgres:16
```

### 3. Create `.env` File

Copy `.env.example` to `.env`:

```bash
copy .env.example .env
```

Fill in the values (details below):

```env
# PostgreSQL Connection
DATABASE_URL="postgresql://postgres:mypassword@localhost:5432/google_calendar_db?schema=public"

# Google OAuth (from Google Cloud Console)
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"
GOOGLE_REDIRECT_URI="http://localhost:5000/api/auth/google/callback"

# JWT Secrets (generate random strings)
JWT_ACCESS_SECRET="generate-random-string-here-32-chars-minimum"
JWT_REFRESH_SECRET="generate-random-string-here-32-chars-minimum"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"

# Server Config
PORT=5000
NODE_ENV=development

# Frontend URL (for CORS and redirects)
FRONTEND_URL="http://localhost:3000"
```

### 4. Google Cloud Console Setup

#### 4.1 Create Google Cloud Project

1. Go to https://console.cloud.google.com/
2. Click **"Create Project"**
3. Project name: **"Google Calendar App"**
4. Click **Create**

#### 4.2 Enable Google Calendar API

1. In navigation → **APIs & Services** → **Library**
2. Search **"Google Calendar API"**
3. Click on it → **Enable**

#### 4.3 Configure OAuth Consent Screen

1. **APIs & Services** → **OAuth consent screen**
2. User Type: **External** → **Create**
3. Fill in:
   - App name: **Google Calendar App**
   - User support email: **your email**
   - Developer contact: **your email**
4. Click **Save and Continue**

#### 4.4 Add Scopes

1. Click **Add or Remove Scopes**
2. Filter "calendar" and add:
   - `https://www.googleapis.com/auth/calendar`
   - `https://www.googleapis.com/auth/userinfo.email`
   - `https://www.googleapis.com/auth/userinfo.profile`
3. Click **Update** → **Save and Continue**

#### 4.5 Add Test Users

1. Click **Add Users**
2. Enter your Gmail: **your-email@gmail.com**
3. Click **Add** → **Save and Continue**

#### 4.6 Create OAuth Credentials

1. **APIs & Services** → **Credentials** → **Create Credentials** → **OAuth client ID**
2. Application type: **Web application**
3. Name: **Calendar App Web Client**
4. **Authorized redirect URIs**:
   - Click **+ Add URI**
   - Enter: `http://localhost:5000/api/auth/google/callback`
5. Click **Create**
6. **Copy Client ID and Client Secret** → Put in `.env`

### 5. Run Prisma Migrations

```bash
# Generate Prisma Client
npm run prisma:generate

# Create tables in database
npm run prisma:migrate
# When prompted for migration name, enter: init
```

### 6. Start Development Server

```bash
npm run dev
```

Server will be available at: **http://localhost:5000**

## 🗄️ Database Schema

### User Model
```prisma
model User {
  id            String   @id @default(uuid())
  email         String   @unique
  name          String?
  googleId      String   @unique
  accessToken   String
  refreshToken  String
  events        Event[]
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}
```

### Event Model
```prisma
model Event {
  id          String   @id @default(uuid())
  googleId    String   @unique
  summary     String
  description String?
  startTime   DateTime
  endTime     DateTime
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/auth/google` | Get OAuth URL | ❌ |
| GET | `/api/auth/google/callback` | OAuth callback | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ |
| POST | `/api/auth/refresh` | Refresh access token | Cookie |
| POST | `/api/auth/logout` | Logout | ✅ |

### Events

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/events?days=7` | Get events (auto-sync) | ✅ |
| POST | `/api/events` | Create event | ✅ |

**Note:** `GET /events` automatically syncs with Google Calendar before returning events!

## 🔐 Authentication

### JWT + HttpOnly Cookies

1. User logs in via Google OAuth
2. Backend creates JWT tokens:
   - **Access Token** (15 min) - in HttpOnly cookie
   - **Refresh Token** (7 days) - in HttpOnly cookie
3. Frontend automatically sends cookies with every request
4. When access token expires:
   - Frontend automatically calls `/auth/refresh`
   - Backend verifies refresh token
   - Backend sets new access token
   - Request is retried

### Error Codes

| Code | Meaning | Frontend Action |
|------|---------|-----------------|
| `TOKEN_EXPIRED` | Access token expired | Auto refresh |
| `NO_ACCESS_TOKEN` | No access token | Auto refresh |
| `INVALID_TOKEN` | Token is invalid | Auto refresh |
| `REFRESH_TOKEN_EXPIRED` | Refresh token expired | Redirect to login |
| `NO_REFRESH_TOKEN` | No refresh token | Redirect to login |
| `INVALID_REFRESH_TOKEN` | Refresh token invalid | Redirect to login |

## 🔧 Scripts

```bash
# Development
npm run dev              # Run with nodemon (auto-restart)

# Production
npm run build           # Compile TypeScript
npm start               # Run production build

# Database
npm run prisma:generate  # Generate Prisma Client
npm run prisma:migrate   # Run migrations
npm run prisma:studio    # Open Prisma Studio (GUI)

# Utility
npm run prisma:reset     # Reset database (DELETES EVERYTHING!)
```

## 🔄 Migrations

### Creating New Migration

1. Change `schema.prisma`
2. Run:
```bash
npm run prisma:migrate
# Enter migration name (e.g.: add_new_field)
```

### Resetting Database (DANGEROUS!)

```bash
npm run prisma:reset
# This will DELETE all data and re-run migrations
```

### Example: Adding New Field

1. Edit `prisma/schema.prisma`:
```prisma
model Event {
  // ... existing fields
  location String?  // New field
}
```

2. Create migration:
```bash
npm run prisma:migrate
# Name: add_event_location
```

3. Prisma will:
   - Update database
   - Generate SQL migration
   - Update Prisma Client

## 🌍 Environment Variables - Detailed

### DATABASE_URL

**Format:** `postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public`

**Examples:**

```bash
# Docker Local
DATABASE_URL="postgresql://postgres:mypassword@localhost:5432/google_calendar_db?schema=public"

# Neon.tech Cloud
DATABASE_URL="postgresql://user:password@ep-cool-name-123456.eu-central-1.aws.neon.tech/neondb?sslmode=require"

# Railway Cloud
DATABASE_URL="postgresql://postgres:password@containers-us-west-123.railway.app:7654/railway?sslmode=require"
```

### Google OAuth

**GOOGLE_CLIENT_ID** - From Google Cloud Console → Credentials
- Format: `123456789-abcdef.apps.googleusercontent.com`

**GOOGLE_CLIENT_SECRET** - From Google Cloud Console → Credentials
- Format: `GOCSPX-AbCdEfGhIjKlMnOpQrStUvWxYz`

**GOOGLE_REDIRECT_URI** - Callback URL
- Development: `http://localhost:5000/api/auth/google/callback`
- Production: `https://yourdomain.com/api/auth/google/callback`

### JWT Secrets

Generate random strings (minimum 32 characters):

```bash
# PowerShell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | % {[char]$_})

# Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 🐳 Docker Setup

### Docker Compose (Recommended)

Create `docker-compose.yml` in root:

```yaml
version: '3.8'
services:
  postgres:
    image: postgres:16
    container_name: postgres-calendar
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: mypassword
      POSTGRES_DB: google_calendar_db
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

Run:
```bash
docker-compose up -d
```

## 🚨 Troubleshooting

### Problem: "Can't reach database"

**Solution:**
```bash
# Check if Docker is running
docker ps

# Start PostgreSQL container
docker start postgres-calendar

# Check logs
docker logs postgres-calendar
```

### Problem: "Client ID is empty"

**Cause:** `.env` not loaded or has syntax error

**Solution:**
1. Check that `.env` exists in `backend/` folder
2. No spaces around `=`: `GOOGLE_CLIENT_ID=value` ✅
3. Restart server after changing `.env`

### Problem: "Insufficient Permission" (Google Calendar)

**Cause:** Calendar scope not added or old token

**Solution:**
1. Google Cloud Console → OAuth consent screen → Scopes
2. Add: `https://www.googleapis.com/auth/calendar`
3. Go to: https://myaccount.google.com/permissions
4. Remove access for "Calendar App"
5. Login again in application

### Problem: "Access blocked: App not verified"

**Cause:** App is in "Testing" mode

**Solution:**
1. Google Cloud Console → OAuth consent screen
2. Add your email to **Test users**
3. Use that email for login

### Problem: Migration Failed

**Solution:**
```bash
# Reset database and retry
npm run prisma:reset

# Or manually delete migration folder and retry
rm -rf prisma/migrations
npm run prisma:migrate
```

## 📊 Prisma Studio

Prisma Studio is a GUI tool for browsing and editing database:

```bash
npm run prisma:studio
```

Opens at: http://localhost:5555

You can:
- Browse all tables
- Add/edit/delete records
- View relationships between data

## 🔒 Security Best Practices

1. **Never commit `.env`** - In `.gitignore`
2. **Use strong JWT secrets** - Minimum 32 characters
3. **HTTPS in production** - Secure flag on cookies
4. **Rate limiting** - Add in production
5. **Input validation** - Already implemented
6. **SQL Injection** - Protected with Prisma
7. **XSS Protection** - HttpOnly cookies

## 📦 Production Deployment

### Backend Deployment Options

1. **Railway** (Easiest)
   - Auto-detect Node.js
   - Auto PostgreSQL addon
   - Set env variables

2. **Render**
   - Free tier available
   - PostgreSQL included
   - Easy setup

3. **Heroku**
   - Classic option
   - Add PostgreSQL addon
   - Set buildpacks

4. **VPS (DigitalOcean, AWS, etc.)**
   - Full control
   - Setup nginx
   - PM2 process manager

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong JWT secrets
- [ ] Setup PostgreSQL (managed service)
- [ ] Update `GOOGLE_REDIRECT_URI` to production URL
- [ ] Update `FRONTEND_URL` to production URL
- [ ] Enable HTTPS/SSL
- [ ] Setup monitoring (Sentry, LogRocket)
- [ ] Setup backups (database)
- [ ] Rate limiting middleware
- [ ] CORS restricted to your domain

## 📝 Project Structure

```
backend/
├── prisma/
│   ├── schema.prisma           # Database schema
│   └── migrations/             # Database migrations
├── src/
│   ├── config/
│   │   ├── google.config.ts   # Google OAuth setup
│   │   └── prisma.config.ts   # Prisma client
│   ├── controllers/
│   │   ├── auth.controller.ts  # Auth logic
│   │   └── event.controller.ts # Event logic
│   ├── middleware/
│   │   ├── auth.middleware.ts  # JWT verification
│   │   └── error.middleware.ts # Error handling
│   ├── routes/
│   │   ├── auth.routes.ts      # Auth endpoints
│   │   └── event.routes.ts     # Event endpoints
│   ├── services/
│   │   └── calendar.service.ts # Google Calendar API
│   ├── utils/
│   │   └── jwt.util.ts         # JWT helpers
│   └── index.ts                # App entry point
├── .env                        # Environment variables (gitignored)
├── .env.example                # Template
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## 🆘 Support

For problems and questions:

1. Check `.env` configuration
2. Check Google Cloud Console setup
3. Look at logs in terminal
4. Check Docker/PostgreSQL status

## 📄 License

MIT

---

**Built with Express, TypeScript, Prisma and Google Calendar API** 🚀
