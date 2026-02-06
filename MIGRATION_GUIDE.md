# 📚 Prisma Migration & Database Management Guide

Complete guide for managing database schema changes with Prisma.

---

## 📋 Table of Contents

1. [Quick Overview](#-quick-overview)
2. [Initial Setup](#-initial-setup)
3. [What Are Migrations?](#-what-are-migrations)
4. [Creating Migrations](#-creating-migrations)
5. [Running Migrations](#-running-migrations)
6. [Common Scenarios](#-common-scenarios)
7. [Migration Commands](#-migration-commands)
8. [Prisma Studio](#-prisma-studio)
9. [Troubleshooting](#-troubleshooting)
10. [Production Migrations](#-production-migrations)
11. [Best Practices](#-best-practices)

---

## 🚀 Quick Overview

**What is Prisma?**
- Modern ORM (Object-Relational Mapping) for TypeScript
- Manages database schema and connections
- Generates type-safe database client

**What are Migrations?**
- Version control for your database schema
- Track changes over time
- Safe schema updates

**Why use Migrations?**
- ✅ Safe schema changes
- ✅ Rollback capability
- ✅ Team collaboration
- ✅ Production safety
- ✅ Change history

---

## 🏁 Initial Setup

### 1. Database Running

Make sure PostgreSQL is running:

```bash
# Check if running
docker ps

# If not running, start it
docker start postgres-calendar

# If container doesn't exist
docker run --name postgres-calendar \
  -e POSTGRES_PASSWORD=mypassword \
  -e POSTGRES_DB=google_calendar_db \
  -p 5432:5432 \
  -d postgres:16
```

### 2. Configure .env

`backend/.env`:
```env
DATABASE_URL="postgresql://postgres:mypassword@localhost:5432/google_calendar_db?schema=public"
```

### 3. Generate Prisma Client

```bash
cd backend
npm run prisma:generate
```

This creates TypeScript types from `schema.prisma`.

### 4. Create Initial Migration

```bash
npm run prisma:migrate dev
# Or:
npx prisma migrate dev --name init
```

Enter name: `init` (or `initial_setup`)

**What happens:**
1. Reads `prisma/schema.prisma`
2. Creates SQL migration files
3. Applies migration to database
4. Updates Prisma Client

---

## 🤔 What Are Migrations?

### Migration Files

Located in: `backend/prisma/migrations/`

```
migrations/
├── 20240101120000_init/
│   └── migration.sql
├── 20240115100000_add_user_avatar/
│   └── migration.sql
└── migration_lock.toml
```

### migration.sql Example

```sql
-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "googleId" TEXT NOT NULL,
    "accessToken" TEXT NOT NULL,
    "refreshToken" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
```

### Migration History

Prisma tracks which migrations have been applied:

```bash
npx prisma migrate status
```

Output:
```
✓ Database schema is up to date!

Status
  ✓ Migration: 20240101120000_init
  ✓ Migration: 20240115100000_add_user_avatar
```

---

## 🆕 Creating Migrations

### Scenario: Add New Field to User

**1. Update schema.prisma:**

```prisma
model User {
  id           String   @id @default(uuid())
  email        String   @unique
  name         String?
  avatarUrl    String?  // ← New field
  googleId     String   @unique
  accessToken  String
  refreshToken String
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  events       Event[]
}
```

**2. Create migration:**

```bash
npx prisma migrate dev --name add_user_avatar
```

**3. Prisma will:**
- Generate migration SQL
- Apply to database
- Update Prisma Client
- Show summary

Output:
```
✓ Generated migration: 20240115100000_add_user_avatar
✓ Applied migration: 20240115100000_add_user_avatar
✓ Generated Prisma Client
```

---

## ▶️ Running Migrations

### Development

```bash
npm run prisma:migrate dev
# Or:
npx prisma migrate dev
```

**Behavior:**
- Creates migration if needed
- Applies to database
- Generates Prisma Client
- Interactive (asks for name)

### Production

```bash
npx prisma migrate deploy
```

**Behavior:**
- Only applies existing migrations
- Non-interactive
- Doesn't create new migrations
- Safe for CI/CD

### Check Status

```bash
npx prisma migrate status
```

---

## 🎯 Common Scenarios

### 1. Add New Field

**Goal:** Add `phoneNumber` to User

**Schema:**
```prisma
model User {
  // ... existing fields
  phoneNumber String?
}
```

**Command:**
```bash
npx prisma migrate dev --name add_phone_number
```

---

### 2. Make Field Required

**Goal:** Make `name` required (non-nullable)

**⚠️ Warning:** Requires existing data handling!

**Schema:**
```prisma
model User {
  id   String @id
  name String  // ← Was String?, now String
}
```

**Command:**
```bash
npx prisma migrate dev --name make_name_required
```

**Manually edit migration SQL:**

```sql
-- Set default value for existing NULL rows
UPDATE "User" SET "name" = 'Unknown' WHERE "name" IS NULL;

-- Make column required
ALTER TABLE "User" ALTER COLUMN "name" SET NOT NULL;
```

---

### 3. Add New Model (Table)

**Goal:** Add Notification model

**Schema:**
```prisma
model Notification {
  id        String   @id @default(uuid())
  userId    String
  message   String
  read      Boolean  @default(false)
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model User {
  // ... existing fields
  notifications Notification[]
}
```

**Command:**
```bash
npx prisma migrate dev --name add_notifications
```

---

### 4. Rename Field

**Goal:** Rename `name` to `fullName`

**⚠️ Prisma treats this as delete + create!**

**Better approach - manually edit migration:**

**Schema:**
```prisma
model User {
  fullName String?  // ← Was "name"
}
```

**Command:**
```bash
npx prisma migrate dev --name rename_name_to_fullname --create-only
```

**Edit generated SQL:**

```sql
-- Don't drop and recreate - just rename!
ALTER TABLE "User" RENAME COLUMN "name" TO "fullName";
```

**Apply:**
```bash
npx prisma migrate dev
```

---

### 5. Add Index

**Goal:** Index `Event.startTime` for performance

**Schema:**
```prisma
model Event {
  // ... fields
  startTime DateTime
  
  @@index([startTime])
}
```

**Command:**
```bash
npx prisma migrate dev --name add_event_start_time_index
```

---

### 6. Add Default Value

**Goal:** Default `createdAt` timestamp

**Schema:**
```prisma
model Event {
  createdAt DateTime @default(now())
}
```

**Command:**
```bash
npx prisma migrate dev --name add_created_at_default
```

---

## 📝 Migration Commands

### Development

| Command | Description |
|---------|-------------|
| `npx prisma migrate dev` | Create & apply migration (interactive) |
| `npx prisma migrate dev --name <name>` | Create with specific name |
| `npx prisma migrate dev --create-only` | Create without applying |
| `npx prisma migrate status` | Show migration status |
| `npx prisma migrate reset` | Reset database (⚠️ deletes data) |

### Production

| Command | Description |
|---------|-------------|
| `npx prisma migrate deploy` | Apply pending migrations |
| `npx prisma migrate status` | Check status |
| `npx prisma migrate resolve --applied <name>` | Mark as applied manually |

### Utilities

| Command | Description |
|---------|-------------|
| `npx prisma generate` | Generate Prisma Client |
| `npx prisma db push` | Push schema without migration (dev only!) |
| `npx prisma db pull` | Pull schema from database (introspection) |
| `npx prisma studio` | Open Prisma Studio GUI |

---

## 🎨 Prisma Studio

Visual database editor:

```bash
npm run prisma:studio
# Or:
npx prisma studio
```

Opens: http://localhost:5555

**Features:**
- Browse tables
- View records
- Edit data
- Filter & search
- Create records
- Delete records

**Perfect for:**
- Debugging
- Testing
- Quick edits
- Data inspection

---

## 🚨 Troubleshooting

### ❌ "Can't reach database server"

**Cause:** PostgreSQL not running

**Solution:**
```bash
docker start postgres-calendar
docker ps  # Verify running
```

---

### ❌ "Migration failed to apply"

**Cause:** Schema conflict or SQL error

**Solution:**
```bash
# 1. Check migration SQL
cat prisma/migrations/<timestamp>_<name>/migration.sql

# 2. Check database state
npx prisma migrate status

# 3. Manually fix database
psql -U postgres -d google_calendar_db

# 4. Mark migration as applied
npx prisma migrate resolve --applied <migration_name>

# OR: Reset database (⚠️ deletes data!)
npx prisma migrate reset
```

---

### ❌ "P3009: migrate.lock is missing"

**Cause:** Migration directory not in git

**Solution:**
```bash
# Never delete migration_lock.toml!
git add prisma/migrations/
git commit -m "Add migrations"
```

---

### ❌ "P3006: Migration already applied"

**Cause:** Duplicate migration

**Solution:**
```bash
npx prisma migrate status
npx prisma migrate resolve --applied <name>
```

---

### ❌ "Schema and database are out of sync"

**Cause:** Schema changed without migration

**Solution:**
```bash
# Option 1: Create migration
npx prisma migrate dev --name sync_schema

# Option 2: Push schema (dev only!)
npx prisma db push

# Option 3: Pull from database
npx prisma db pull
```

---

### ❌ "Prisma Client outdated"

**Cause:** Schema changed but client not regenerated

**Solution:**
```bash
npm run prisma:generate
# OR:
npx prisma generate
```

---

## 🚢 Production Migrations

### Deployment Checklist

1. **Test locally:**
   ```bash
   # Fresh database test
   npx prisma migrate reset
   npx prisma migrate dev
   npm run dev
   ```

2. **Backup production database:**
   ```bash
   pg_dump -U postgres -d google_calendar_db > backup.sql
   ```

3. **Apply migrations:**
   ```bash
   npx prisma migrate deploy
   ```

4. **Verify:**
   ```bash
   npx prisma migrate status
   ```

---

### Safe Production Strategy

**Before deploying:**

1. ✅ Test migration on staging database
2. ✅ Backup production database
3. ✅ Review all migration SQL
4. ✅ Plan rollback strategy
5. ✅ Schedule maintenance window
6. ✅ Monitor application logs

**During deployment:**

```bash
# 1. Stop application (prevent writes)
pm2 stop app

# 2. Backup database
pg_dump ... > backup_$(date +%Y%m%d_%H%M%S).sql

# 3. Apply migrations
npx prisma migrate deploy

# 4. Verify
npx prisma migrate status

# 5. Start application
pm2 start app

# 6. Monitor logs
pm2 logs
```

---

### Rollback Strategy

**If migration fails:**

```bash
# 1. Stop application
pm2 stop app

# 2. Restore backup
psql -U postgres -d google_calendar_db < backup.sql

# 3. Investigate issue
cat prisma/migrations/.../migration.sql

# 4. Fix and retry
npx prisma migrate deploy
```

---

## ✅ Best Practices

### 1. Migration Naming

**Good names:**
- `add_user_avatar`
- `create_notifications_table`
- `add_event_index`
- `make_email_required`

**Bad names:**
- `migration1`
- `update`
- `fix`
- `test`

---

### 2. Small Migrations

**❌ Bad: One large migration**
```
giant_update:
- Add 5 new fields
- Create 3 new tables
- Add 10 indexes
- Rename 4 columns
```

**✅ Good: Multiple small migrations**
```
1. add_user_fields
2. create_notifications_table
3. add_performance_indexes
4. rename_user_columns
```

---

### 3. Never Edit Applied Migrations

**❌ Bad:**
```bash
# Migration already applied
vim prisma/migrations/20240101_init/migration.sql
# Edit file
```

**✅ Good:**
```bash
# Create new migration
npx prisma migrate dev --name fix_user_schema
```

---

### 4. Use `--create-only` for Risky Changes

```bash
# Don't apply immediately
npx prisma migrate dev --create-only --name risky_change

# Review SQL
cat prisma/migrations/.../migration.sql

# Manually edit if needed
vim prisma/migrations/.../migration.sql

# Apply after review
npx prisma migrate dev
```

---

### 5. Version Control

**Always commit:**
```bash
git add prisma/schema.prisma
git add prisma/migrations/
git commit -m "Add user avatar field"
```

---

### 6. Data Migrations

For complex data transformations, create empty migration and add custom SQL:

```bash
npx prisma migrate dev --create-only --name migrate_user_data
```

Edit SQL:
```sql
-- Transform data before schema change
UPDATE "User" 
SET "role" = 'admin' 
WHERE "email" LIKE '%@company.com';

-- Then apply schema change
ALTER TABLE "User" ADD COLUMN "role" TEXT NOT NULL DEFAULT 'user';
```

---

### 7. Testing Migrations

**Test on fresh database:**
```bash
# Reset database
npx prisma migrate reset

# Apply all migrations
npx prisma migrate dev

# Seed test data
npx prisma db seed
```

---

## 📊 Migration Examples

### Example 1: Add Event Categories

**Goal:** Add category system to events

**1. Update schema.prisma:**
```prisma
enum EventCategory {
  WORK
  PERSONAL
  MEETING
  REMINDER
}

model Event {
  id          String        @id @default(uuid())
  summary     String
  category    EventCategory @default(PERSONAL)
  // ... other fields
}
```

**2. Create migration:**
```bash
npx prisma migrate dev --name add_event_categories
```

---

### Example 2: Add User Preferences

**Goal:** Add user settings table

**1. Update schema.prisma:**
```prisma
model UserPreferences {
  id                String  @id @default(uuid())
  userId            String  @unique
  theme             String  @default("light")
  notifications     Boolean @default(true)
  defaultEventDuration Int  @default(60)
  user              User    @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model User {
  // ... existing fields
  preferences UserPreferences?
}
```

**2. Create migration:**
```bash
npx prisma migrate dev --name add_user_preferences
```

---

## 🔍 Debugging Migrations

### View Applied Migrations

```bash
npx prisma migrate status
```

### View Migration SQL

```bash
cat prisma/migrations/<timestamp>_<name>/migration.sql
```

### Check Database Schema

```bash
# PostgreSQL
psql -U postgres -d google_calendar_db

# List tables
\dt

# Describe table
\d "User"

# Exit
\q
```

### Prisma Client Version

```bash
npx prisma -v
```

---

## 📚 Additional Resources

- **Prisma Docs:** https://www.prisma.io/docs
- **Migrate Reference:** https://www.prisma.io/docs/reference/api-reference/command-reference#migrate
- **Schema Reference:** https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference
- **Prisma Studio:** https://www.prisma.io/studio

---

## 🆘 Getting Help

1. Check `npx prisma migrate status`
2. Review migration SQL files
3. Check backend terminal for errors
4. Try `npx prisma generate`
5. Reset database: `npx prisma migrate reset` (⚠️ deletes data)

---

## Summary

**Development Workflow:**
```bash
1. Edit prisma/schema.prisma
2. npx prisma migrate dev --name <description>
3. Test changes
4. Commit to git
```

**Production Workflow:**
```bash
1. Pull latest code
2. Backup database
3. npx prisma migrate deploy
4. Verify with npx prisma migrate status
```

**Remember:**
- ✅ Migrations are version control for database
- ✅ Always test migrations locally first
- ✅ Backup production before migrating
- ✅ Never edit applied migrations
- ✅ Use descriptive migration names

---

**Happy Migrating!** 🚀✨
