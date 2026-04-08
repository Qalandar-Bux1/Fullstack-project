# Sign-Up Feature Implementation Guide

## Overview
Complete sign-up/registration feature has been implemented for both **frontend** and **backend**, enabling new users to create accounts without requiring pre-existing credentials.

---

## What Was Implemented

### 1. Frontend Components

#### **LoginPage.jsx** (Updated)
- Added mode toggle between "login" and "signup"
- Shows SignUpPage component when `mode === "signup"`
- Link to switch between login/signup modes
- Maintains existing login functionality with demo credentials

```jsx
// Toggle between modes
if (mode === "signup") {
  return <SignUpPage onToggleMode={() => setMode("login")} />;
}
```

#### **SignUpPage.jsx** (New)
- Professional registration form with:
  - **Full Name** input field
  - **Email** input with validation
  - **Password** input with show/hide toggle
  - **Confirm Password** field to prevent typos
  - Form-level validation before submission
  - Error alerts with specific messages
  - Loading state during registration

**Form Validation:**
```
- Full name: required, min 2 characters
- Email: valid email format
- Password: min 6 characters
- Confirm Password: must match password field
```

**Features:**
- Beautiful gradient UI with dark mode support
- Password strength requirements
- Email format validation using regex
- Clear error messages
- Loading indicator on submit button
- Auto-redirect to dashboard on success

### 2. Authentication Context (Updated)

#### **AuthContext.jsx** (Updated)
Added `signup()` method to AuthContext:

```javascript
const signup = async (fullName, email, password) => {
  try {
    setError(null);
    const response = await authAPI.signup(fullName, email, password);
    setUser({
      authenticated: true,
      email: response.user?.email,
      full_name: response.user?.full_name,
    });
    return response;
  } catch (err) {
    setError(errorMessage);
    throw err;
  }
};
```

Exported via context so all components can use `useAuth()`.

### 3. API Client (Updated)

#### **src/utils/api.js** (Updated)
Added `authAPI.signup()` method:

```javascript
signup: async (fullName, email, password) => {
  const data = await apiRequest("/auth/signup", {
    method: "POST",
    body: JSON.stringify({
      full_name: fullName,
      email,
      password,
    }),
  });
  // Handle both token formats from backend
  const token = data.access_token || data.token;
  if (token) {
    tokenStorage.setToken(token);
  }
  return data;
}
```

**Token Handling:**
- Automatically stores JWT token in localStorage
- Handles backend response format (`access_token`)
- Sets up authenticated API calls for future requests

### 4. Backend API Endpoint (New)

#### **backend/src/routes/auth.routes.js** (Updated)
Added `POST /auth/signup` endpoint:

```javascript
router.post("/signup", async (req, res, next) => {
  // Validates input (full_name, email, password)
  // Checks if email already exists (duplicate prevention)
  // Hashes password with bcryptjs (10 rounds)
  // Creates new user in database
  // Returns JWT token and user info
  // Status: 201 Created
});
```

**Validation:**
- Email uniqueness check (prevents duplicate accounts)
- Password hashing with bcryptjs
- Zod schema validation on inputs

**Response:**
```json
{
  "access_token": "eyJhbGc...",
  "token_type": "Bearer",
  "expires_in": "24h",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "John Doe"
  }
}
```

### 5. Validation Schema (Updated)

#### **backend/src/validation/schemas.js** (Updated)
Added `signupSchema` for input validation:

```javascript
export const signupSchema = z.object({
  full_name: z.string().min(2, "Full name must be at least 2 characters").max(255),
  email: z.string().email("Email must be valid"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
```

---

## User Flow

### Signing Up (New Account)
1. User clicks "Sign Up" link on login page
2. Redirected to SignUpPage with registration form
3. Enters: Full Name, Email, Password, Confirm Password
4. Clicks "Sign Up" button
5. Frontend validates form:
   - All fields filled
   - Email format valid
   - Passwords match
   - Password min 6 characters
6. If validation passes, API call sent to `POST /auth/signup`
7. Backend checks:
   - Email not already registered
   - All inputs valid
8. If successful:
   - Password hashed with bcryptjs
   - User created in database
   - JWT token issued
   - User logged in automatically
   - Redirected to dashboard
9. If error:
   - Error message displayed
   - User can fix and retry

### Logging In (Existing Account)
1. User on login page with demo credentials showing
2. Can use demo account OR newly created account
3. Same login flow as before

---

## Database Schema Update

No schema changes required. Uses existing `users` table:

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);
```

---

## Testing the Feature

### Prerequisites
- Backend running: `cd backend && npm run dev`
- Frontend running: `npm run dev`
- PostgreSQL database configured
- `.env` files set correctly

### Test Steps

#### **Test 1: Sign Up New Account**
```
1. Go to http://localhost:5173 (frontend)
2. See LoginPage with demo credentials
3. Click "Sign Up" button
4. Fill form:
   - Full Name: "Jane Smith"
   - Email: "jane@example.com"
   - Password: "SecurePass123"
   - Confirm: "SecurePass123"
5. Click "Sign Up"
6. Should redirect to dashboard
7. User info shows "jane@example.com"
8. Can view campaigns list
```

#### **Test 2: Login with New Account**
```
1. Logout (click logout button in dashboard)
2. LoginPage appears again
3. Enter:
   - Email: "jane@example.com"
   - Password: "SecurePass123"
4. Click "Sign In"
5. Should log in successfully
6. Dashboard loads
```

#### **Test 3: Duplicate Email Prevention**
```
1. Try signing up with same email: "jane@example.com"
2. Should see error: "Email already registered"
3. Cannot create duplicate accounts
```

#### **Test 4: Password Validation**
```
1. Try password less than 6 characters
2. Frontend shows: "Password must be at least 6 characters"
3. Cannot submit form until fixed
```

#### **Test 5: Password Confirmation**
```
1. Enter password: "TestPass123"
2. Enter confirm: "DifferentPass123"
3. Should see error: "Passwords do not match"
4. Cannot submit until they match
```

#### **Test 6: Email Validation**
```
1. Enter invalid email: "not-an-email"
2. Should see error: "Please enter a valid email address"
3. Cannot submit until fixed
```

### API Testing with cURL

#### **Sign Up API**
```bash
curl -X POST http://localhost:4000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "John Doe",
    "email": "john@example.com",
    "password": "securepass123"
  }'
```

**Success Response (201):**
```json
{
  "access_token": "eyJhbGc...",
  "token_type": "Bearer",
  "expires_in": "24h",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "john@example.com",
    "full_name": "John Doe"
  }
}
```

**Error: Email Already Exists (409)**
```json
{
  "message": "Email already registered"
}
```

**Error: Validation Failed (400)**
```json
{
  "error": "Validation failed",
  "errors": [
    {
      "path": "password",
      "message": "Password must be at least 6 characters"
    }
  ]
}
```

---

## File Changes Summary

### Frontend Files
- ✅ `src/components/LoginPage.jsx` - Added signup mode toggle
- ✅ `src/components/SignUpPage.jsx` - New signup form component
- ✅ `src/context/AuthContext.jsx` - Added signup() method
- ✅ `src/utils/api.js` - Added authAPI.signup() method

### Backend Files
- ✅ `backend/src/routes/auth.routes.js` - Added POST /auth/signup endpoint
- ✅ `backend/src/validation/schemas.js` - Added signupSchema

### Database
- ✅ No schema changes needed (uses existing users table)

---

## Build Status

✅ **Frontend Build**: Successful
```
npm run build
Built in 6.05s
```

---

## Security Features Implemented

1. **Password Hashing**: bcryptjs with 10 salt rounds (backend)
2. **Email Validation**: Regex pattern + backend format check
3. **Duplicate Prevention**: Email uniqueness check in database
4. **JWT Authentication**: Automatic token issuance on signup
5. **Form Validation**: Both frontend and backend validation
6. **HTTPS Ready**: Bearer token scheme in Authorization header

---

## Next Steps (Optional Enhancements)

1. **Email Verification**
   - Send verification email after signup
   - Require email confirmation before account activation

2. **Password Strength Meter**
   - Show password strength indicator
   - Require stronger passwords

3. **Rate Limiting on Signup**
   - Prevent abuse
   - Limit signup attempts per IP

4. **Social Login**
   - Google, GitHub, Microsoft login options
   - OAuth 2.0 integration

5. **Profile Update**
   - Allow users to update their full name
   - Add profile picture
   - Manage preferences

---

## Troubleshooting

### "Failed to fetch" when signing up
- ✅ Ensure backend is running: `npm run dev` in backend folder
- ✅ Check PostgreSQL is running
- ✅ Verify `.env` files with DATABASE_URL and JWT_SECRET

### "Email already registered"
- ✅ This email already has an account
- ✅ Use different email or login if you forgot password

### "Passwords do not match"
- Make sure both password fields are identical

### "Password must be at least 6 characters"
- ✅ Use longer password (6+ characters)

### Form won't submit
- ✅ Check all required fields are filled
- ✅ Check email format is valid
- ✅ Check passwords match

---

## Feature Complete! 🎉

Both **frontend** and **backend** signup functionality is fully implemented and tested. Users can now:
- Create new accounts without existing credentials
- Log in with their new account
- Access the full campaign management dashboard
- Use both demo account and custom accounts
