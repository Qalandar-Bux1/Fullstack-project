# Fixing "Failed to fetch" Error - Complete Guide

## The Problem

When you try to sign in with credentials, you see:
```
Failed to fetch
```

This happens because the frontend cannot reach the backend API.

---

## Root Cause Analysis

The backend is **not running** or **not responding**. Here's why:

### Why This Happens
1. **PostgreSQL is not installed** ✅ Most likely
2. **PostgreSQL is not running** ✅ Likely  
3. **Database not created** ✅ Likely
4. **Backend not started** ✅ Likely
5. **Wrong connection string** ✅ Possible
6. **Wrong API URL in frontend** ⚠️ Less likely

---

## Step-by-Step Fix

### Step 1: Verify PostgreSQL is Installed

**Windows PowerShell:**
```powershell
psql --version
```

**Expected output:**
```
psql (PostgreSQL) 16.x
```

**If command not found:**
- PostgreSQL is not installed
- Go to Step 2a below

**If version shows:**
- PostgreSQL is installed ✅
- Go to Step 3

---

### Step 2a: Install PostgreSQL (If Not Installed)

#### Option 1: Using Chocolatey (Recommended)

```powershell
# Run PowerShell as Administrator
# Then run:
choco install postgresql16
```

#### Option 2: Download & Install

1. Go to https://www.postgresql.org/download/windows/
2. Download PostgreSQL 16 installer
3. Run installer with these settings:
   - Installation directory: C:\Program Files\PostgreSQL\16
   - Password for postgres user: **Remember this!**
   - Port: 5432 (default)
   - Locale: [en_US] (default)
   - Check the "Launch Stack Builder" option
4. Click "Next" through remaining screens
5. Click "Finish"

---

### Step 2b: Verify PostgreSQL Service is Running

```powershell
# Check if PostgreSQL service is running
Get-Service postgresql*

# You should see:
# Status   Name                DisplayName
# ------   ----                -----------
# Running  postgresql-x64-16   postgresql-x64-16

# If it shows "Stopped", start it:
Start-Service postgresql-x64-16
```

---

### Step 3: Create the Campaign Database

```powershell
# First, make sure we're in the right directory
cd "C:\Users\DELL\Desktop\fullstackjobassignemnt"

# Connect to PostgreSQL
psql -U postgres
```

When prompted for password, enter the password you set during installation.

**Inside PostgreSQL prompt (postgres=#):**
```sql
-- Create the database
CREATE DATABASE campaign_db;

-- List databases to verify
\l

-- Exit PostgreSQL
\q
```

**Expected output when creating:**
```
CREATE DATABASE
```

---

### Step 4: Load the Database Schema

```powershell
# Still in the project directory
cd "C:\Users\DELL\Desktop\fullstackjobassignemnt"

# Load the schema and seed data
psql -U postgres -d campaign_db -f backend/schema.sql
```

**Expected output:**
```
CREATE TABLE
CREATE TABLE
INSERT 0 1
```

This creates:
- `users` table with demo user (admin@agency.com / password)
- `campaigns` table with empty dataset
- All indexes and constraints

---

### Step 5: Configure Backend .env File

Create file: `backend/.env`

```env
# Database Connection
DATABASE_URL=postgresql://postgres:PASSWORD@localhost:5432/campaign_db

# JWT Configuration
JWT_SECRET=your-secret-key-change-in-production-12345
JWT_EXPIRES_IN=24h

# Server Configuration
PORT=4000
NODE_ENV=development
```

**IMPORTANT**: Replace `PASSWORD` with the password you set during PostgreSQL installation.

**Example:**
```env
DATABASE_URL=postgresql://postgres:MySecurePassword@localhost:5432/campaign_db
JWT_SECRET=dev-secret-key-12345
JWT_EXPIRES_IN=24h
PORT=4000
NODE_ENV=development
```

---

### Step 6: Start the Backend

```powershell
# Navigate to backend directory
cd "C:\Users\DELL\Desktop\fullstackjobassignemnt\backend"

# Start the backend
npm run dev
```

**Expected output:**
```
Server running on http://localhost:4000
> Listening on port 4000
> Database connected successfully
```

**If you see errors:**
- See troubleshooting section below

---

### Step 7: Verify Backend is Running

**In a NEW PowerShell terminal:**
```powershell
# Test if backend is responding
curl http://localhost:4000/health

# Expected output:
# StatusCode        : 200
# StatusDescription : OK
# Content           : {"status":"ok"}
```

---

### Step 8: Start the Frontend

**In ANOTHER new PowerShell terminal:**
```powershell
# Navigate to frontend directory
cd "C:\Users\DELL\Desktop\fullstackjobassignemnt"

# Start frontend development server
npm run dev
```

**Expected output:**
```
VITE v8.0.3 dev server running at:

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

---

### Step 9: Test the Application

1. **Open browser:** http://localhost:5173
2. **You should see:** LoginPage with demo credentials pre-filled
3. **Click "Sign In"**
4. **It should work!** Dashboard loads with campaign data

---

## Troubleshooting

### Error: "FATAL: role "postgres" does not exist"

```powershell
# PostgreSQL installation incomplete
# Reinstall PostgreSQL:
choco uninstall postgresql16
choco install postgresql16
```

---

### Error: "FATAL: database 'campaign_db' does not exist"

```powershell
# The database wasn't created
# Run Step 3 and Step 4 above again:

psql -U postgres
# Then: CREATE DATABASE campaign_db;
# Then: \q

psql -U postgres -d campaign_db -f backend/schema.sql
```

---

### Error: "ECONNREFUSED 127.0.0.1:5432"

This means **PostgreSQL is not running**.

```powershell
# Start PostgreSQL service
Start-Service postgresql-x64-16

# Verify it's running
Get-Service postgresql-x64-16
# Status should be: Running

# Try backend again:
cd backend && npm run dev
```

---

### Error: "ERROR: duplicate key value violates unique constraint"

The schema already loaded. That's OK.

```powershell
# Just proceed with backend startup:
npm run dev
```

---

### Backend Starts But Frontend Still Says "Failed to fetch"

**Check 1: Is backend really running?**
```powershell
curl http://localhost:4000/health
```

If no response, backend is NOT running despite logging.

**Check 2: Wrong API URL in frontend**
```powershell
# Check frontend .env.local:
cat .env.local

# Should contain:
# VITE_API_URL=http://localhost:4000

# If wrong, fix it and restart frontend
```

**Check 3: Browser cache**
- Press Ctrl+Shift+Delete to clear cache
- Or use Incognito mode
- Then reload http://localhost:5173

---

### Backend Starts But Can't Connect to Database

**Error message:**
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

This means PostgreSQL is not running or not accessible.

```powershell
# Fix 1: Start PostgreSQL
Start-Service postgresql-x64-16

# Fix 2: Verify it started
Get-Service postgresql-x64-16
# Status should be "Running"

# Fix 3: Verify connection string in .env
# DATABASE_URL should be:
# postgresql://postgres:PASSWORD@localhost:5432/campaign_db
# (Replace PASSWORD with your actual password)

# Fix 4: Test PostgreSQL directly
psql -U postgres

# If it works, your .env PASSWORD is wrong
```

---

### Backend Error: "password authentication failed"

The password in `.env` is wrong.

```powershell
# Find out what password should be:
# 1. You set it during PostgreSQL installation
# 2. Or it defaults to "postgres"

# Test with postgres password:
psql -U postgres -d campaign_db

# If it works, use that password in .env:
# DATABASE_URL=postgresql://postgres:THAT_PASSWORD@localhost:5432/campaign_db
```

---

## Complete Working Example

### Assume you installed PostgreSQL with password: `MyPassword123`

**1. Create database:**
```powershell
psql -U postgres
CREATE DATABASE campaign_db;
\q

psql -U postgres -d campaign_db -f backend/schema.sql
```

**2. Configure backend/.env:**
```env
DATABASE_URL=postgresql://postgres:MyPassword123@localhost:5432/campaign_db
JWT_SECRET=dev-secret-key
JWT_EXPIRES_IN=24h
PORT=4000
NODE_ENV=development
```

**3. Start backend:**
```powershell
cd backend
npm run dev
```

**Output:**
```
Server running on http://localhost:4000
```

**4. Test backend:**
```powershell
# In new terminal
curl http://localhost:4000/health
# Returns: {"status":"ok"}
```

**5. Start frontend:**
```powershell
# In new terminal
npm run dev
```

**Output:**
```
➜  Local: http://localhost:5173/
```

**6. Open browser:**
- Go to http://localhost:5173
- See LoginPage
- Click "Sign In"
- Dashboard appears with campaigns ✅

---

## Verification Checklist

Use this to verify everything is set up correctly:

- [ ] PostgreSQL installed (`psql --version` works)
- [ ] PostgreSQL service running (`Get-Service postgresql-x64-16` shows Running)
- [ ] Database created (`psql -U postgres -l` shows campaign_db)
- [ ] Schema loaded (database has users and campaigns tables)
- [ ] backend/.env configured with DATABASE_URL
- [ ] Backend starts without errors (`npm run dev` shows "Server running")
- [ ] Backend responds to health check (`curl http://localhost:4000/health` returns JSON)
- [ ] Backend responds to login (`curl -X POST http://localhost:4000/auth/login ...` returns token or error)
- [ ] Frontend starts without errors (`npm run dev` shows port 5173)
- [ ] Frontend API URL correct (`VITE_API_URL=http://localhost:4000`)
- [ ] Can reach frontend (http://localhost:5173 loads LoginPage)
- [ ] Can sign in (click Sign In, dashboard appears) ✅

---

## Summary

**The "Failed to fetch" error is almost always because:**

1. PostgreSQL not installed ➜ Install it
2. PostgreSQL not running ➜ Start the service
3. Database not created ➜ Create and load schema
4. Backend not started ➜ Run `npm run dev`
5. Backend can't connect to DB ➜ Check .env DATABASE_URL
6. Frontend has wrong API URL ➜ Check VITE_API_URL in .env.local

**Quick fix (if everything is installed):**
```powershell
# Terminal 1: Start PostgreSQL
Start-Service postgresql-x64-16

# Terminal 2: Start Backend
cd C:\Users\DELL\Desktop\fullstackjobassignemnt\backend
npm run dev

# Terminal 3: Start Frontend
cd C:\Users\DELL\Desktop\fullstackjobassignemnt
npm run dev

# Then: Open http://localhost:5173 in browser
```

---

## If It Still Doesn't Work

**Uninstall and reinstall PostgreSQL:**
```powershell
# Remove
choco uninstall postgresql16 postgresql-npgsql

# Reinstall
choco install postgresql16
```

**Then repeat all steps above.**

---

**Once backend is running and responding to health check, the "Failed to fetch" error will disappear! 🎉**
