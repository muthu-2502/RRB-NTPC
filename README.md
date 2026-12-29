# RRB NTPC Study Plan & Progress Dashboard

A comprehensive study tracker for RRB NTPC exam preparation with Tamil YouTube integration, progress tracking, and daily schedule management.

**Tech Stack:** Next.js (React) + NestJS + Supabase

## 🚀 Quick Start

### Prerequisites
- Node.js (v18+)
- Supabase account (for data persistence)

### Setup

1. **Install dependencies:**
```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
```

2. **Configure environment variables:**
```bash
# Copy example env file
cp .env.example .env

# Edit .env with your credentials
# SUPABASE_URL=your_supabase_url
# SUPABASE_ANON_KEY=your_supabase_anon_key
# SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

3. **Set up Supabase database:**
- Run the SQL from `supabase_schema.sql` in your Supabase SQL Editor
- This creates the necessary tables and RLS policies

4. **Start the services:**

```bash
# Terminal 1: Backend
cd backend
npm run start:dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

Then open http://localhost:3000

## 🔐 Security Features

### 1. Environment Variables
- Sensitive credentials in `.env` file
- `.env` is gitignored to prevent exposure
- Use `.env.example` as template

### 2. Password Hashing
- Backend uses bcrypt for password hashing
- Passwords never stored in plain text
- First-time admin creation on first login

### 3. Supabase RLS Policies
- Proper user-based access control
- Service role only can manage users
- Users can only access their own data

### 4. Authentication Flow
- Frontend authenticates via backend API
- Session management via sessionStorage
- No client-side credential validation

### 5. Supabase JS Client
- Official @supabase/supabase-js integration
- Type-safe database operations
- Built-in error handling

## 📊 Features

### Next.js Frontend (frontend/)
- ✅ React-based modern UI
- ✅ Authentication with backend API
- ✅ Progress tracking (Maths, Reasoning, GA)
- ✅ Video player integration
- ✅ Password change functionality
- ✅ Responsive design

### NestJS Backend (backend/)
- ✅ REST API for state management
- ✅ User authentication with password hashing
- ✅ Password change functionality
- ✅ Supabase integration with official client
- ✅ CORS enabled
- ✅ Supabase integration
- ✅ CORS enabled

## 🔧 API Endpoints

### GET /api/study
Get current study state
```json
{
  "id": "default",
  "syllabus_progress": {},
  "video_watch": {},
  "daily_schedule": []
}
```

### POST /api/study
Save study state
```json
{
  "syllabus_progress": {},
  "video_watch": {},
  "daily_schedule": []
}
```

### POST /api/study/login
Authenticate user
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### POST /api/study/change-password
Change user password
```json
{
  "email": "user@example.com",
  "oldPassword": "old123",
  "newPassword": "new123"
}
```

## 📁 Project Structure

```
RRB-NTPC-DB/
├── backend/                # NestJS API server
│   ├── src/
│   │   ├── study/
│   │   │   ├── study.controller.ts
│   │   │   └── study.service.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   └── package.json
├── frontend/               # Next.js React app
│   ├── src/
│   │   └── app/
│   │       ├── page.tsx
│   │       ├── layout.tsx
│   │       └── globals.css
│   └── package.json
├── supabase_schema.sql     # Database schema
├── .env                    # Environment variables (not in git)
├── .env.example           # Environment template
└── .gitignore             # Git ignore rules
```

## 🎯 First-Time Setup

On first login, the system will:
1. Check if any users exist in Supabase
2. If no users exist, the first login creates an admin account
3. Password is hashed with bcrypt before storage
4. Subsequent logins require valid credentials from database

**No default credentials needed!**

## 🔒 Security Checklist

- [x] Environment variables for sensitive data
- [x] Password hashing with bcrypt
- [x] Proper RLS policies in Supabase
- [x] Backend authentication instead of client-side
- [x] Official Supabase JS client
- [ ] JWT token implementation (future)
- [ ] Rate limiting (future)
- [ ] HTTPS/SSL in production (future)

## 🐛 Troubleshooting

### Backend won't start
- Check if port 3001 is available
- Ensure `.env` file exists with SUPABASE_SERVICE_ROLE_KEY
- Run `npm install` in backend directory

### Frontend won't start
- Check if port 3000 is available
- Ensure backend is running on port 3001
- Run `npm install` in frontend directory

### Login fails
- Ensure backend is running
- Check Supabase database tables exist
- Verify RLS policies in Supabase
- Check browser console for errors

### Supabase sync fails
- Check SUPABASE_URL and keys in .env
- Verify Supabase project is active
- Check RLS policies in Supabase

## 📝 Notes

- Next.js + NestJS full stack application
- React-based modern UI with server-side API
- For production, deploy both frontend and backend
- Supabase handles data persistence and authentication

## 🚧 Future Improvements

1. Add more features (video tracker, charts, search)
2. Implement JWT token-based authentication
3. Add user registration (not just admin)
4. Implement role-based access control
5. Add analytics and reporting
6. Mobile app version
7. Offline support with PWA

---

Generated with [Devin](https://devin.ai)
