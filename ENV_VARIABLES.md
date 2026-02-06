# 🔐 Environment Variables Guide

Complete guide for configuring environment variables for the Google Calendar application.

---

## 📋 Table of Contents

1. [Overview](#-overview)
2. [Backend Environment Variables](#-backend-environment-variables)
3. [Frontend Environment Variables](#-frontend-environment-variables)
4. [Development vs Production](#-development-vs-production)
5. [Security Best Practices](#-security-best-practices)
6. [Examples](#-examples)
7. [Troubleshooting](#-troubleshooting)

---

## 🎯 Overview

### What are Environment Variables?

Environment variables are configuration values stored outside your code:
- ✅ Security (secrets not in git)
- ✅ Flexibility (different values per environment)
- ✅ Separation of concerns
- ✅ Easy deployment

### File Structure

```
GoogleCalendar/
├── backend/
│   ├── .env                # Your actual values (gitignored)
│   └── .env.example        # Template (committed to git)
└── frontend/
    ├── .env                # Your actual values (gitignored)
    └── .env.example        # Template (committed to git)
```

---

## 🔧 Backend Environment Variables

File: `backend/.env`

### Complete Example

```env
# Database
DATABASE_URL="postgresql://postgres:mypassword@localhost:5432/google_calendar_db?schema=public"

# Google OAuth
GOOGLE_CLIENT_ID="324345380407-xxxxx.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-xxxxx"
GOOGLE_REDIRECT_URI="http://localhost:5000/api/auth/google/callback"

# JWT Authentication
JWT_ACCESS_SECRET="your-random-secret-key-minimum-32-characters-long"
JWT_REFRESH_SECRET="another-random-secret-key-minimum-32-characters-long"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL
FRONTEND_URL="http://localhost:3000"
```

---

### Database Variables

#### `DATABASE_URL`

**Description:** PostgreSQL connection string

**Format:**
```
postgresql://[USER]:[PASSWORD]@[HOST]:[PORT]/[DATABASE]?schema=public
```

**Components:**
- `USER`: Database username (default: `postgres`)
- `PASSWORD`: Database password
- `HOST`: Database host (default: `localhost`)
- `PORT`: Database port (default: `5432`)
- `DATABASE`: Database name
- `schema`: Database schema (default: `public`)

**Examples:**

**Local Docker:**
```env
DATABASE_URL="postgresql://postgres:mypassword@localhost:5432/google_calendar_db?schema=public"
```

**Neon.tech (Cloud):**
```env
DATABASE_URL="postgresql://user:password@ep-cool-name-123456.us-east-2.aws.neon.tech/neondb?sslmode=require"
```

**Supabase (Cloud):**
```env
DATABASE_URL="postgresql://postgres:password@db.projectref.supabase.co:5432/postgres"
```

**Railway (Cloud):**
```env
DATABASE_URL="postgresql://postgres:password@containers-us-west-123.railway.app:7432/railway"
```

**⚠️ Important:**
- Ensure PostgreSQL is running before starting backend
- Add `?sslmode=require` for cloud databases
- Never commit this value to git!

---

### Google OAuth Variables

#### `GOOGLE_CLIENT_ID`

**Description:** OAuth 2.0 Client ID from Google Cloud Console

**Where to get:**
1. Go to: https://console.cloud.google.com/apis/credentials
2. Click on your OAuth Client
3. Copy **"Client ID"**

**Format:**
```
324345380407-xxxxxxxxxxxxxxxxxxxxxxxx.apps.googleusercontent.com
```

**Example:**
```env
GOOGLE_CLIENT_ID="placeholder.apps.googleusercontent.com"
```

---

#### `GOOGLE_CLIENT_SECRET`

**Description:** OAuth 2.0 Client Secret from Google Cloud Console

**Where to get:**
1. Go to: https://console.cloud.google.com/apis/credentials
2. Click on your OAuth Client
3. Copy **"Client secret"**

**Format:**
```
GOCSPX-xxxxxxxxxxxxxxxxxxxxx
```

**Example:**
```env
GOOGLE_CLIENT_SECRET="GOCSPX-placeholder"
```

**⚠️ Important:**
- Keep this secret! Never share or commit to git
- Treat like a password

---

#### `GOOGLE_REDIRECT_URI`

**Description:** Callback URL after Google OAuth

**Format:**
```
http://[BACKEND_HOST]:[BACKEND_PORT]/api/auth/google/callback
```

**Examples:**

**Development:**
```env
GOOGLE_REDIRECT_URI="http://localhost:5000/api/auth/google/callback"
```

**Production:**
```env
GOOGLE_REDIRECT_URI="https://api.yourdomain.com/api/auth/google/callback"
```

**⚠️ Important:**
- Must EXACTLY match URI in Google Cloud Console
- No trailing slash
- Must be added to "Authorized redirect URIs" in OAuth Client settings
- For production, use HTTPS!

---

### JWT Variables

#### `JWT_ACCESS_SECRET`

**Description:** Secret key for signing JWT access tokens

**Requirements:**
- Minimum 32 characters
- Random and unpredictable
- Different from `JWT_REFRESH_SECRET`

**How to generate:**

**Linux/Mac:**
```bash
openssl rand -base64 32
```

**Windows PowerShell:**
```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

**Online:**
- https://randomkeygen.com/ (use "Fort Knox Passwords")

**Example:**
```env
JWT_ACCESS_SECRET="a8f5f167f44f4964e6c998dee827110c3f5a5fc8"
```

**⚠️ Important:**
- Never share or commit to git
- Change if compromised
- Use different secrets for dev/prod

---

#### `JWT_REFRESH_SECRET`

**Description:** Secret key for signing JWT refresh tokens

**Requirements:**
- Same as `JWT_ACCESS_SECRET`
- MUST be different from `JWT_ACCESS_SECRET`

**Example:**
```env
JWT_REFRESH_SECRET="9b2f8c73e22e5a91b6d042f5c8e74a1d2e3f4b5c"
```

---

#### `JWT_ACCESS_EXPIRY`

**Description:** How long access tokens are valid

**Format:** Time string (s, m, h, d)

**Recommended:**
```env
JWT_ACCESS_EXPIRY="15m"
```

**Options:**
- `5m` = 5 minutes
- `15m` = 15 minutes (recommended)
- `30m` = 30 minutes
- `1h` = 1 hour
- `2h` = 2 hours

**⚠️ Guidelines:**
- Shorter = more secure
- Longer = fewer refreshes
- 15-30 minutes is good balance

---

#### `JWT_REFRESH_EXPIRY`

**Description:** How long refresh tokens are valid

**Format:** Time string (s, m, h, d)

**Recommended:**
```env
JWT_REFRESH_EXPIRY="7d"
```

**Options:**
- `1d` = 1 day
- `7d` = 7 days (recommended)
- `30d` = 30 days
- `90d` = 90 days

**⚠️ Guidelines:**
- Shorter = more secure (users logout more often)
- Longer = better UX (stay logged in longer)
- 7 days is good balance

---

### Server Variables

#### `PORT`

**Description:** Port where backend server runs

**Default:** `5000`

**Example:**
```env
PORT=5000
```

**Common alternatives:**
- `3001` (if frontend uses 3000)
- `8000` (common alternative)
- `8080` (common alternative)

**⚠️ Important:**
- Must be available (not used by other apps)
- Update `GOOGLE_REDIRECT_URI` if you change this
- Update frontend API URL if you change this

---

#### `NODE_ENV`

**Description:** Environment mode

**Options:**
- `development`: Development mode (verbose logging)
- `production`: Production mode (minimal logging)
- `test`: Testing mode

**Examples:**

**Development:**
```env
NODE_ENV=development
```

**Production:**
```env
NODE_ENV=production
```

**Impact:**
- Affects logging level
- Affects error messages (detailed vs minimal)
- Some libraries behave differently

---

#### `FRONTEND_URL`

**Description:** Frontend URL for CORS configuration

**Format:**
```
http://[FRONTEND_HOST]:[FRONTEND_PORT]
```

**Examples:**

**Development:**
```env
FRONTEND_URL="http://localhost:3000"
```

**Production:**
```env
FRONTEND_URL="https://yourdomain.com"
```

**⚠️ Important:**
- Must match exactly where frontend is hosted
- No trailing slash
- Used for CORS policy
- Protects backend from unauthorized domains

---

## 💻 Frontend Environment Variables

File: `frontend/.env`

### Complete Example

```env
# Backend API URL
VITE_API_BASE_URL=http://localhost:5000/api
```

**⚠️ Note:** Frontend env vars are OPTIONAL for local development!

---

### `VITE_API_BASE_URL`

**Description:** Backend API base URL

**Format:**
```
http://[BACKEND_HOST]:[BACKEND_PORT]/api
```

**Default behavior:**
- If NOT set: Uses `http://localhost:5000/api`
- If set: Uses custom value

**Examples:**

**Development (custom port):**
```env
VITE_API_BASE_URL=http://localhost:8000/api
```

**Production:**
```env
VITE_API_BASE_URL=https://api.yourdomain.com/api
```

**⚠️ Important:**
- Must end with `/api`
- No trailing slash after `api`
- Must match backend URL
- Prefix with `VITE_` for Vite to expose it

---

## 🔄 Development vs Production

### Development Setup

**Backend `.env`:**
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/google_calendar_db?schema=public"
GOOGLE_CLIENT_ID="[your-client-id].apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-[your-secret]"
GOOGLE_REDIRECT_URI="http://localhost:5000/api/auth/google/callback"
JWT_ACCESS_SECRET="dev-access-secret-32-chars-min"
JWT_REFRESH_SECRET="dev-refresh-secret-32-chars-min"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
```

**Frontend `.env` (optional):**
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

### Production Setup

**Backend `.env`:**
```env
DATABASE_URL="postgresql://user:pass@prod-host:5432/db?sslmode=require"
GOOGLE_CLIENT_ID="[your-client-id].apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-[your-secret]"
GOOGLE_REDIRECT_URI="https://api.yourdomain.com/api/auth/google/callback"
JWT_ACCESS_SECRET="prod-access-secret-64-chars-recommended"
JWT_REFRESH_SECRET="prod-refresh-secret-64-chars-recommended"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"
PORT=5000
NODE_ENV=production
FRONTEND_URL="https://yourdomain.com"
```

**Frontend `.env`:**
```env
VITE_API_BASE_URL=https://api.yourdomain.com/api
```

---

### Key Differences

| Variable | Development | Production |
|----------|-------------|------------|
| `DATABASE_URL` | Local/Docker | Cloud (SSL) |
| `GOOGLE_REDIRECT_URI` | `http://localhost` | `https://domain` |
| `JWT_*_SECRET` | 32+ chars | 64+ chars |
| `NODE_ENV` | `development` | `production` |
| `FRONTEND_URL` | `http://localhost:3000` | `https://domain` |
| `VITE_API_BASE_URL` | `http://localhost:5000` | `https://api.domain` |

---

## 🔒 Security Best Practices

### 1. Never Commit Secrets

**✅ Do:**
```bash
# .gitignore already contains:
.env
.env.local
.env.production
```

**❌ Don't:**
```bash
git add .env
git commit -m "Add env file"  # ← NEVER DO THIS!
```

---

### 2. Use Strong Secrets

**❌ Weak:**
```env
JWT_ACCESS_SECRET="secret123"
JWT_REFRESH_SECRET="password"
```

**✅ Strong:**
```env
JWT_ACCESS_SECRET="a8f5f167f44f4964e6c998dee827110c3f5a5fc8abc123def456"
JWT_REFRESH_SECRET="9b2f8c73e22e5a91b6d042f5c8e74a1d2e3f4b5cxyz789uvw012"
```

---

### 3. Different Secrets Per Environment

**Development:**
```env
JWT_ACCESS_SECRET="dev-secret-a8f5f167f44f4964e6c998dee827110c"
```

**Production:**
```env
JWT_ACCESS_SECRET="prod-secret-completely-different-value-here"
```

---

### 4. Rotate Secrets Periodically

Schedule:
- Development: Every 3-6 months
- Production: Every 1-3 months
- If compromised: Immediately!

---

### 5. Use Environment-Specific Files

**Option 1: Multiple .env files**
```
.env.development
.env.production
.env.test
```

**Option 2: Hosting platform env vars**
- Railway: Project → Variables
- Vercel: Project Settings → Environment Variables
- Heroku: Settings → Config Vars

---

## 📝 Examples

### Example 1: Local Development (Docker)

**Backend `.env`:**
```env
DATABASE_URL="postgresql://postgres:mypassword@localhost:5432/google_calendar_db?schema=public"
GOOGLE_CLIENT_ID="324345380407-abc123.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-xyz789"
GOOGLE_REDIRECT_URI="http://localhost:5000/api/auth/google/callback"
JWT_ACCESS_SECRET="local-dev-access-secret-32chars-min"
JWT_REFRESH_SECRET="local-dev-refresh-secret-32chars-min"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
```

**Frontend `.env`:** (not needed)

---

### Example 2: Production (Railway + Vercel)

**Backend `.env` (Railway):**
```env
DATABASE_URL="postgresql://postgres:pass@containers-us-west-123.railway.app:7432/railway"
GOOGLE_CLIENT_ID="324345380407-abc123.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-xyz789"
GOOGLE_REDIRECT_URI="https://calendar-api.railway.app/api/auth/google/callback"
JWT_ACCESS_SECRET="prod-access-secret-very-long-random-string-64-chars-recommended"
JWT_REFRESH_SECRET="prod-refresh-secret-different-very-long-random-string-64-chars"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"
PORT=5000
NODE_ENV=production
FRONTEND_URL="https://calendar.vercel.app"
```

**Frontend `.env` (Vercel):**
```env
VITE_API_BASE_URL=https://calendar-api.railway.app/api
```

---

### Example 3: Production (Neon DB + Render)

**Backend `.env` (Render):**
```env
DATABASE_URL="postgresql://user:pass@ep-cool-name-123456.us-east-2.aws.neon.tech/neondb?sslmode=require"
GOOGLE_CLIENT_ID="324345380407-abc123.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-xyz789"
GOOGLE_REDIRECT_URI="https://calendar-api.onrender.com/api/auth/google/callback"
JWT_ACCESS_SECRET="render-prod-access-secret-64-chars"
JWT_REFRESH_SECRET="render-prod-refresh-secret-64-chars"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"
PORT=5000
NODE_ENV=production
FRONTEND_URL="https://calendar.netlify.app"
```

**Frontend `.env` (Netlify):**
```env
VITE_API_BASE_URL=https://calendar-api.onrender.com/api
```

---

## 🚨 Troubleshooting

### ❌ "Environment variable not found"

**Error:**
```
Error: GOOGLE_CLIENT_ID is undefined
```

**Solutions:**

1. **Check file exists:**
```bash
# Backend
cd backend
ls -la | grep .env

# Should show: .env
```

2. **Check syntax (NO spaces around =):**

**❌ Wrong:**
```env
GOOGLE_CLIENT_ID = "value"
```

**✅ Correct:**
```env
GOOGLE_CLIENT_ID="value"
```

3. **Restart server:**
```bash
# Stop with Ctrl+C
# Start again
npm run dev
```

---

### ❌ "Database connection failed"

**Solutions:**

1. **Check PostgreSQL is running:**
```bash
docker ps
# Should show postgres container
```

2. **Verify DATABASE_URL format:**
```env
DATABASE_URL="postgresql://USER:PASS@HOST:PORT/DB?schema=public"
```

3. **Test connection:**
```bash
npx prisma db push
```

---

### ❌ "OAuth redirect_uri_mismatch"

**Solutions:**

1. **Check GOOGLE_REDIRECT_URI matches Google Cloud Console:**
   - No trailing slash
   - Correct protocol (http vs https)
   - Correct port
   - Correct path

2. **Update Google Cloud Console:**
   - Go to: https://console.cloud.google.com/apis/credentials
   - Click your OAuth Client
   - Under "Authorized redirect URIs", add exact URL
   - Save and wait 5 minutes

---

### ❌ "CORS error"

**Solutions:**

1. **Check FRONTEND_URL:**
```env
FRONTEND_URL="http://localhost:3000"
```

2. **Verify frontend URL matches:**
```bash
# Frontend should run on:
http://localhost:3000
```

3. **Clear browser cookies and cache**

---

## 📚 Additional Resources

- **Dotenv Documentation:** https://github.com/motdotla/dotenv
- **Vite Env Variables:** https://vitejs.dev/guide/env-and-mode.html
- **12-Factor App:** https://12factor.net/config
- **Security Best Practices:** https://owasp.org/www-project-top-ten/

---

## 🎯 Summary

### Required Backend Variables

```env
DATABASE_URL                # PostgreSQL connection
GOOGLE_CLIENT_ID            # From Google Cloud Console
GOOGLE_CLIENT_SECRET        # From Google Cloud Console
GOOGLE_REDIRECT_URI         # OAuth callback URL
JWT_ACCESS_SECRET           # Random string (32+ chars)
JWT_REFRESH_SECRET          # Random string (32+ chars)
FRONTEND_URL                # Frontend origin for CORS
```

### Optional Backend Variables

```env
JWT_ACCESS_EXPIRY           # Default: 15m
JWT_REFRESH_EXPIRY          # Default: 7d
PORT                        # Default: 5000
NODE_ENV                    # Default: development
```

### Optional Frontend Variables

```env
VITE_API_BASE_URL           # Default: http://localhost:5000/api
```

---

**Remember:**
- ✅ Never commit `.env` files to git
- ✅ Use strong, random secrets
- ✅ Different secrets for dev/prod
- ✅ Rotate secrets periodically
- ✅ Use `.env.example` as template

---

**Happy Configuring!** 🔐✨
