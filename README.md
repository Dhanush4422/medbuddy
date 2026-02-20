# 💊 MedBuddy — Medication Reminder App

A full-stack medication reminder app for patients and caretakers. Patients mark medications as taken daily; caretakers get emailed if a dose is missed.

---

## 🛠 Tech Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| State | Redux Toolkit |
| Forms | React Hook Form + Zod |
| Backend | Node.js, Express |
| Database | MySQL (with Stored Procedures) |
| Auth | JWT (bcryptjs) |
| Email | Nodemailer (Gmail SMTP) |
| Cron | node-cron |

---

## 📁 Project Structure

```
medbuddy/
├── backend/
│   ├── config/db.js          # MySQL pool connection
│   ├── middleware/
│   │   ├── auth.js           # JWT auth middleware
│   │   └── validate.js       # Zod validation middleware
│   ├── routes/
│   │   ├── auth.js           # POST /signup, POST /login, GET /me
│   │   ├── medications.js    # CRUD medications
│   │   └── logs.js           # Mark taken, history
│   ├── services/
│   │   ├── emailService.js   # Nodemailer email alerts
│   │   └── cronService.js    # Cron: check missed meds every minute
│   ├── app.js
│   ├── server.js
│   └── .env.example
├── frontend/
│   └── src/
│       ├── app/              # Next.js App Router pages
│       ├── components/       # Reusable UI + feature components
│       ├── store/            # Redux slices
│       ├── hooks/            # useAuth, useAppDispatch
│       ├── lib/              # api-client, schemas, utils
│       └── types/            # TypeScript interfaces
└── database.sql              # Full DB schema + stored procedures
```

---

## Setup (Local)

### 1. Database
```bash
mysql -u root -p < database.sql
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your values
npm run dev
```

backend/.env values needed:
- DB_HOST, DB_USER, DB_PASSWORD, DB_NAME
- JWT_SECRET (any long random string)
- SMTP_USER, SMTP_PASS (Gmail + App Password)

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000

---

## Deployment

### Backend → Railway
1. railway.app → New Project → GitHub repo → root dir = backend
2. Add MySQL plugin, set env vars, run database.sql
3. Copy backend URL

### Frontend → Vercel  
1. vercel.com → New Project → GitHub → root dir = frontend
2. Add env var: NEXT_PUBLIC_API_URL = https://your-railway-url/api
3. Deploy

---

## API Endpoints

- POST /api/auth/signup
- POST /api/auth/login  
- GET  /api/auth/me
- GET  /api/medications
- GET  /api/medications/today
- POST /api/medications
- DELETE /api/medications/:id
- POST /api/logs/mark-taken
- GET  /api/logs/history

---

## Features
- User signup & login (JWT)
- Add medications (name, dosage, frequency, time)
- Mark medication as taken today
- Progress ring showing daily completion
- Caretaker email alerts for missed doses
- Full medication history
- Form validation with Zod
- TypeScript (no any types)
- Redux Toolkit state management
