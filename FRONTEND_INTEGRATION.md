# Frontend-Backend Integration Guide

## Overview

Your React frontend is now fully integrated with the Task 2.1 Express.js backend. This document explains the architecture, setup process, and usage patterns.

## Architecture

### Authentication Flow

```
Login Page (unauthenticated) 
  ↓
AuthContext (useAuth hook)
  ↓
JWT Token Storage (localStorage)
  ↓
API Requests (Bearer token in headers)
  ↓
Protected Routes/Dashboard
```

### API Client Structure

All API requests flow through `src/utils/api.js`:
- **Token Management**: Automatic JWT token storage/retrieval
- **Request Interceptors**: Adds Authorization header automatically
- **Error Handling**: 401 responses trigger logout events
- **Campaign CRUD**: Full suite of create, read, update, delete operations

### Component Hierarchy

```
AuthProvider (src/context/AuthContext.jsx)
  ├─ LoginPage (if not authenticated)
  └─ Dashboard/App (if authenticated)
      ├─ Sidebar (with dynamic client list from API)
      ├─ Header (with logout button)
      └─ Main Content
          ├─ KPI Cards (aggregated from campaigns)
          ├─ Chart Section (trend visualization)
          ├─ Campaign Table (with delete action)
          └─ Creative Brief Builder
```

## Setup Instructions

### Prerequisites

- **Backend**: Express.js server running on `http://localhost:4000`
- **PostgreSQL**: Database with `campaign_db` created and schema applied
- **Node.js**: v16+ installed

### Step 1: Start the Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your PostgreSQL connection string and JWT secret
npm run dev
```

Expected output:
```
Server running on port 4000
Database connection successful
Health check available at http://localhost:4000/health
```

### Step 2: Configure Frontend Environment

The `.env.local` file is already configured:

```env
VITE_API_URL=http://localhost:4000
VITE_OPENAI_API_KEY=sk-proj-... (your API key)
```

If needed, update `VITE_API_URL` to match your backend endpoint.

### Step 3: Start the Frontend

```bash
# Terminal in project root
npm run dev
```

Expected output:
```
  VITE v4.x.x  ready in 123 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### Step 4: Login to Dashboard

1. Navigate to `http://localhost:5173/`
2. You'll be redirected to the login page
3. Use demo credentials:
   - **Email**: `admin@agency.com`
   - **Password**: `password`
4. Click "Sign In"

## Features

### Authentication

**Login Flow:**
- Email/password validation
- JWT token generation from backend
- Token stored in localStorage
- Auto-redirect to dashboard on success
- Session persistence across page refreshes

**Logout:**
- Clear JWT token from storage
- Redirect to login page
- Session cleanup

### Campaign Management

**Read Campaigns:**
- Fetches all campaigns from API on dashboard load
- Auto-transforms API response to frontend format
- Displays in campaign table with pagination

**Delete Campaign:**
- Click "Delete" button in the Actions column
- Confirm deletion in dialog
- API call executes soft delete (sets deleted_at timestamp)
- Campaign list refreshes automatically
- Error notification if deletion fails

**Data Mapping:**
The frontend transforms API field names:
- `start_date` → `startDate`
- `end_date` → `endDate`
- `status` → `status` (unchanged)

### Dynamic Client List

The Sidebar now displays clients dynamically from the campaign data:
- Extracts unique clients from all campaigns
- Displays "All Clients" as default filter
- Updates when campaigns are refreshed

### API Error Handling

**401 Unauthorized:**
- Triggered when JWT token expires or is invalid
- Auto-clears token from localStorage
- Dispatches `auth:unauthorized` event
- Redirects user to login page
- Shows error message: "Your session has expired..."

**Other Errors:**
- Network failures show "Failed to load campaigns"
- API validation errors include specific details
- Error alerts appear at top of dashboard
- Users can retry login

## API Endpoints Used

### Authentication
- `POST /auth/login` - Login and get JWT token

### Campaigns
- `GET /campaigns?page=1&limit=100` - List all campaigns
- `GET /campaigns/:id` - Get single campaign (future)
- `POST /campaigns` - Create campaign (future)
- `PUT /campaigns/:id` - Update campaign (future)
- `DELETE /campaigns/:id` - Soft delete campaign

### Health Check
- `GET /health` - Backend availability check

## Token Management

**Storage:**
- JWT tokens stored in `localStorage` under key `auth_token`
- No sensitive data in localStorage besides token
- Token is stateless, no server-side session required

**Expiration:**
- Backend sets default JWT expiration to 1 day (`JWT_EXPIRES_IN=1d`)
- No automatic refresh token mechanism (currently)
- User must re-login when token expires

**Usage in Requests:**
```javascript
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Component API Reference

### useAuth Hook

```javascript
import { useAuth } from './context/AuthContext';

function MyComponent() {
  const { 
    user,           // { authenticated: bool, email: string, full_name: string }
    loading,        // bool - checking auth on mount
    error,          // string | null - error message
    login,          // async (email, password) => Promise
    logout,         // () => void
    isAuthenticated // bool - convenience flag
  } = useAuth();
}
```

### campaignAPI Methods

```javascript
import { campaignAPI, authAPI, tokenStorage } from './utils/api';

// List campaigns with filters
const response = await campaignAPI.list({
  page: 1,
  limit: 20,
  status: 'active',
  client: 'Lumiere Skincare',
  search: 'Summer Launch',
  sort_by: 'spend',
  sort_order: 'desc'
});
// Returns: { data: [...], pagination: { page, limit, total } }

// Get single campaign
const campaign = await campaignAPI.get('campaign-uuid');

// Create campaign
const newCampaign = await campaignAPI.create({
  name: 'Campaign Name',
  client: 'Client Name',
  status: 'draft',
  budget: 50000,
  // ... other fields
});

// Update campaign
await campaignAPI.update('campaign-uuid', {
  status: 'active',
  spend: 15000
});

// Delete campaign (soft delete)
await campaignAPI.delete('campaign-uuid');

// Authentication
const loginResponse = await authAPI.login('email@example.com', 'password');
// Returns: { token, token_type, expires_in, user: { email, full_name, sub } }

authAPI.logout(); // Clear token
```

## Troubleshooting

### "Failed to load campaigns" Error

**Cause**: Backend not running or API_URL incorrect

**Solution**:
1. Verify backend is running on port 4000: `npm run dev` in backend folder
2. Check `VITE_API_URL` in `.env.local` matches backend URL
3. Check browser console for CORS errors
4. Verify PostgreSQL is running and database exists

### "Your session has expired" Message

**Cause**: JWT token invalid, expired, or backend rejected

**Solution**:
1. Log in again with valid credentials
2. Check backend's JWT_SECRET in `.env` matches setup
3. Verify token in localStorage is not corrupted
4. Clear localStorage and re-login

### Login Form Shows "Invalid credentials"

**Cause**: Email/password don't match database

**Solution**:
1. Verify using demo credentials: `admin@agency.com` / `password`
2. Check backend seeded the demo user (run schema.sql)
3. Verify PostgreSQL connection in backend `.env`

### Campaign Table Shows "No campaigns found"

**Cause**: Database has no campaigns or API permissions

**Solution**:
1. Verify backend health: `curl http://localhost:4000/health`
2. Check PostgreSQL `campaigns` table has data: `SELECT COUNT(*) FROM campaigns;`
3. Add test campaigns to database manually
4. Check API logs for errors

### CORS Errors in Console

**Cause**: Backend CORS configuration doesn't allow frontend origin

**Solution**:
1. Verify backend has CORS enabled (it should)
2. Check `Access-Control-Allow-Origin` header includes `http://localhost:5173`
3. Review backend/src/app.js CORS configuration

## Production Deployment

### Backend

1. Deploy Express server to cloud provider (Azure App Service, AWS EC2, etc.)
2. Set environment variables:
   - `PORT`: Server port
   - `DATABASE_URL`: Production PostgreSQL connection string
   - `JWT_SECRET`: Long random string for token signing
   - `NODE_ENV`: Set to "production"
3. Update frontend `VITE_API_URL` to production backend endpoint

### Frontend

1. Build for production: `npm run build`
2. Deploy `dist/` folder to static hosting (Vercel, Netlify, Azure Static Web Apps)
3. Update `VITE_API_URL` environment variable before build
4. Ensure CORS allows production frontend domain

### Environment Variables

Create `.env` file (or set in deployment platform):

**Backend (.env)**:
```
PORT=4000
DATABASE_URL=postgres://user:password@host:5432/campaign_db
JWT_SECRET=your-very-long-random-secret-string-here
JWT_EXPIRES_IN=7d
NODE_ENV=production
```

**Frontend (.env.local or .env.production)**:
```
VITE_API_URL=https://api.yourdomain.com
VITE_OPENAI_API_KEY=sk-proj-...
```

## Next Steps

### To Implement (Future Tasks)

1. **Campaign Create/Edit Form**
   - Add modal or page for creating new campaigns
   - Form validation with Zod schemas
   - API integration using `campaignAPI.create()` and `campaignAPI.update()`

2. **Advanced Filtering**
   - Date range filtering
   - Multi-select status filters
   - Client dropdown from API

3. **Real-time Updates**
   - WebSocket integration for live data
   - Server-sent events for notifications

4. **Token Refresh**
   - Implement refresh token rotation
   - Automatic token refresh before expiration
   - Silent refresh on background tabs

5. **User Management**
   - User profile page
   - Change password functionality
   - Admin user management (future)

6. **Audit Logging**
   - Track who created/modified campaigns
   - Timestamp all operations
   - Activity log UI

## Support & Documentation

- **Backend API Spec**: See `backend/openapi.yaml` for full endpoint documentation
- **Component Props**: Each component exports TypeScript-style prop definitions
- **Error Handling**: Check browser DevTools → Console for detailed error messages
- **Network Requests**: DevTools → Network tab shows all API calls

## Security Notes

⚠️ **Demo Configuration is for Development Only**

- Default credentials should be changed
- JWT_SECRET should be a long random string
- NEVER commit `.env.local` with real secrets
- Use `.env.example` as template for deployments
- Implement HTTPS in production
- Add rate limiting per user (currently per IP)
- Implement refresh token mechanism for security

---

**Last Updated**: April 2026
**Version**: 1.0
**Status**: Frontend-Backend integration complete and ready for campaign CRUD UI implementation
