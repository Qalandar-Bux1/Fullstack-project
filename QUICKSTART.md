# Quick Start Guide - Get It Running

## Current Status
✅ **Frontend**: Build successful, signup feature implemented
✅ **Backend**: Code complete, endpoints ready
❌ **Issue**: Backend not starting (PostgreSQL connection issue)

---

## Fastest Path (No PostgreSQL / No Docker)

If you don't have PostgreSQL installed yet, you can still run the full UI using the built-in mock backend (in-memory users/campaigns/notifications).

```powershell
# Terminal 1 (mock backend)
cd backend
npm run dev:mock

# Terminal 2 (frontend)
cd ..
npm run dev
```

Then open http://localhost:5173 and sign in with:
- Email: `admin@agency.com`
- Password: `password`

---

## The Problem: "Failed to fetch" Error

When you try to sign in, you see **"Failed to fetch"** because:
- Frontend is running ✅
- Backend is NOT running ❌
- Backend tries to connect to PostgreSQL but it's not available

---

## Solution: Setup PostgreSQL

### Step 1: Install PostgreSQL (Windows)

**Option A: Using Chocolatey (Recommended)**
```powershell
# Run PowerShell as Administrator
choco install postgresql16
```

**Option B: Download & Install**
- Go to https://www.postgresql.org/download/windows/
- Download PostgreSQL 16
- Run installer (accept defaults)
- Remember the password you set for `postgres` user

### Step 2: Verify PostgreSQL Installation

```powershell
# Check if PostgreSQL is installed
psql --version
# Should output: psql (PostgreSQL) 16.x.x
```

### Step 3: Create the Database

```powershell
# Connect to PostgreSQL (will prompt for password)
psql -U postgres

# Inside PostgreSQL terminal, create database
CREATE DATABASE campaign_db;

# Exit PostgreSQL
\q
```

### Step 4: Load Schema into Database

```powershell
# Navigate to backend folder
cd backend

# Load schema and seed data
psql -U postgres -d campaign_db -f schema.sql

# Should see something like:
# CREATE TABLE
# INSERT 0 1
```

---

## Step 5: Configure Backend Environment

Create or update `backend/.env`:

```env
# Database
DATABASE_URL=postgresql://postgres:PASSWORD@localhost:5432/campaign_db

# JWT
JWT_SECRET=your-secret-key-here-change-in-production
JWT_EXPIRES_IN=24h

# Server
PORT=4000
NODE_ENV=development
```

Replace `PASSWORD` with the password you set during PostgreSQL installation.

---

## Step 6: Start the Backend

```powershell
cd backend
npm run dev
```

**Expected Output:**
```
Server running on http://localhost:4000
✓ Database connected
✓ Health check available
```

---

## Step 7: Start the Frontend

In a NEW terminal:

```powershell
cd path\to\fullstackjobassignemnt
npm run dev
```

**Expected Output:**
```
Local: http://localhost:5173
```

---

## Step 8: Test the Application

### Test 1: Verify Backend is Running
```powershell
curl http://localhost:4000/health
# Should return: {"status":"ok"}
```

### Test 2: Login with Demo Account
1. Go to http://localhost:5173
2. See LoginPage with fields pre-filled:
   - Email: `admin@agency.com`
   - Password: `password`
3. Click "Sign In"
4. Should see dashboard with campaign data
5. Click logout to return to login page

### Test 3: Create New Account
1. On LoginPage, click "Sign Up"
2. Fill form:
   - Full Name: Your Name
   - Email: your-email@example.com
   - Password: password123
   - Confirm: password123
3. Click "Sign Up"
4. Should redirect to dashboard
5. Logout and login with new account

---

## What's Implemented

### Frontend ✅
- Professional dark-mode UI
- Campaign Performance Dashboard
  - 6 KPI cards (ROI, CTR, CPC, etc.)
  - Revenue & Performance charts
  - Campaign data table
- AI Creative Brief Builder
  - 4-step form wizard
  - OpenAI integration
  - PDF export capability
- Authentication System
  - Login form with demo credentials
  - **NEW**: Sign-up/registration form
  - JWT token management
  - AutoLogout on token expiry

### Backend ✅
- Express.js REST API
- PostgreSQL database
- JWT authentication
- Campaign CRUD endpoints
- User authentication endpoints
  - Login: `POST /auth/login`
  - **NEW**: Sign-up: `POST /auth/signup`
- Error handling & validation
- Rate limiting & security headers

---

## Troubleshooting

### Backend won't start - "connect ECONNREFUSED"
```
✅ PostgreSQL is not running
Solution: Start PostgreSQL service (Windows Services or command line)
```

### Backend won't start - "database does not exist"
```
✅ Database not created
Solution: Run `psql -U postgres -d campaign_db -f schema.sql`
```

### "Invalid email or password" at login
```
✅ Check:
1. Email is exactly: admin@agency.com
2. Password is exactly: password
3. Database has the seed data (schema.sql ran successfully)
```

### "Email already registered" when signing up
```
✅ This email already has an account
✅ Try a different email address
```

### CORS errors in console
```
✅ Backend is running on different port than expected
✅ Check VITE_API_URL in .env.local
✅ Should be: http://localhost:4000
```

### Frontend shows "API Endpoint: http://localhost:4000" but still "Failed to fetch"
```
✅ Backend is NOT responding
Solution:
1. Check if backend is still running
2. Open new terminal: cd backend && npm run dev
3. Verify with: curl http://localhost:4000/health
```

---

## File Structure Overview

```
fullstackjobassignemnt/
├── src/
│   ├── components/
│   │   ├── LoginPage.jsx ✅ (with signup toggle)
│   │   ├── SignUpPage.jsx ✅ (NEW - signup form)
│   │   ├── App.jsx ✅ (Dashboard - API integrated)
│   │   ├── CampaignTable.jsx ✅
│   │   ├── ChartSection.jsx ✅
│   │   ├── CreativeBriefBuilder.jsx ✅ (AI feature)
│   │   └── ...
│   ├── context/
│   │   └── AuthContext.jsx ✅ (with signup method)
│   ├── utils/
│   │   └── api.js ✅ (with signup endpoint)
│   └── main.jsx ✅
│
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.routes.js ✅ (login + signup)
│   │   │   └── campaign.routes.js ✅
│   │   ├── validation/
│   │   │   └── schemas.js ✅ (with signupSchema)
│   │   ├── middleware/
│   │   ├── db.js ✅
│   │   ├── server.js ✅
│   │   └── app.js ✅
│   ├── schema.sql ✅
│   └── .env ✅ (needs configuration)
│
├── .env.local ✅
├── SIGNUP_FEATURE.md ✅ (NEW - this guide)
└── package.json ✅
```

---

## Commands Reference

```powershell
# Check PostgreSQL status
pg_isready -U postgres

# Start PostgreSQL (if not auto-starting)
pg_ctl -D "C:\Program Files\PostgreSQL\16\data" start

# Connect to database
psql -U postgres -d campaign_db

# List databases inside psql
\l

# Load schema
psql -U postgres -d campaign_db -f backend/schema.sql

# Backend development
cd backend && npm install && npm run dev

# Frontend development
npm install && npm run dev

# Frontend production build
npm run build

# Test API
curl http://localhost:4000/health
curl http://localhost:4000/auth/login -X POST ...
```

---

## API Endpoints Available

### Authentication
- `POST /auth/login` - Login with email/password
- `POST /auth/signup` - **NEW** - Create new account
- `GET /health` - Check if backend is running

### Campaigns (requires JWT)
- `GET /campaigns` - List all campaigns
- `POST /campaigns` - Create new campaign
- `PUT /campaigns/:id` - Update campaign
- `DELETE /campaigns/:id` - Soft delete campaign

---

## Next Steps After Setup

1. ✅ Install PostgreSQL
2. ✅ Create database
3. ✅ Load schema
4. ✅ Configure .env files
5. ✅ Start backend
6. ✅ Start frontend
7. ✅ Test login with demo account
8. ✅ Test sign-up with new account
9. ✅ Explore dashboard features
10. ✅ Try AI Creative Brief Builder
11. ✅ Test campaign CRUD operations

---

## Support

If you encounter issues:

1. **Check PostgreSQL is running**
   ```powershell
   pg_isready
   ```

2. **Check backend is responding**
   ```powershell
   curl http://localhost:4000/health
   ```

3. **Check frontend has correct API URL**
   - Open browser DevTools (F12)
   - Check Network tab
   - Verify requests go to `http://localhost:4000`

4. **Check logs**
   - Backend terminal should show requests
   - Frontend console should show API errors

---

## Key Features Overview

### 1. Campaign Performance Dashboard ✅
- Real-time KPI metrics
- Revenue trends chart
- Performance metrics chart
- Campaign data table with filtering
- Delete campaigns with confirmation
- Dark mode support

### 2. AI Creative Brief Builder ✅
- 4-step form wizard
- Brand guidelines input
- Campaign objectives
- Target audience definition
- Key messages
- OpenAI integration for creative briefs
- PDF export of generated brief

### 3. Authentication System ✅
- JWT-based security
- Demo account access
- **NEW**: User registration/signup
- Automatic token refresh
- Secure password hashing
- Session management

### 4. Campaign Management ✅
- Create new campaigns
- View campaign details
- Update campaign information
- Delete campaigns
- Filter by status/client
- Sort by various fields
- Pagination support

---

**All features are fully implemented and ready to use!**
**Just set up PostgreSQL and you're good to go! 🚀**
