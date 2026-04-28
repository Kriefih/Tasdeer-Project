# Export Readiness Assessment Tool

A web-based platform for assessing SME export readiness in Jordan.

---

## 🚀 Getting Started (Run on Localhost)

### Prerequisites
Make sure you have these installed:
- [Node.js](https://nodejs.org) v18 or higher → check with `node -v`
- [PostgreSQL](https://postgresql.org) → check with `psql --version`
- [Git](https://git-scm.com)

---

### Step 1 — Clone the project
```bash
git clone <your-repo-url>
cd export-readiness
```

### Step 2 — Install all dependencies
```bash
npm install          # root
cd client && npm install
cd ../server && npm install
```

### Step 3 — Set up the database

Create a PostgreSQL database:
```sql
CREATE DATABASE era_db;
```

Create the `.env` file in `/server`:
```bash
cd server
cp .env.example .env
```
Then open `.env` and update `DATABASE_URL` with your PostgreSQL password.

### Step 4 — Run database migrations
```bash
cd server
npx prisma migrate dev --name init --schema=src/prisma/schema.prisma
```

### Step 5 — Seed the database (creates users + all questions)
```bash
node src/prisma/seed.js
```

### Step 6 — Start both frontend and backend
From the root folder:
```bash
npm run dev
```

This starts:
- **Frontend** → http://localhost:3000
- **Backend**  → http://localhost:5000

---

## 🔑 Demo Login Credentials
| Role   | Email            | Password   |
|--------|-----------------|------------|
| Admin  | admin@era.jo    | admin123   |
| Expert | expert@era.jo   | expert123  |

---

## 📁 Project Structure
```
/client         ← React frontend (Vite + Tailwind)
  /src
    /pages      ← LoginPage, DashboardPage, CompaniesPage, AssessmentPage, ResultsPage
    /components ← Layout, UI components
    /store      ← Zustand state (auth)
    /api        ← API functions

/server         ← Node.js backend (Express + Prisma)
  /src
    /routes     ← auth, companies, assessments, questions, dashboard
    /services   ← scoringEngine, reportGenerator
    /middleware ← auth (JWT), errorHandler
    /prisma     ← schema.prisma, seed.js
```

---

## 🗺️ How the App Works
1. Expert logs in
2. Creates a company profile (SME details)
3. Starts an assessment for that company
4. Fills in 37 questions across 4 pillars (1–5 scale)
5. Submits → scores are calculated automatically
6. Views results with radar chart, strengths, and gaps
7. Downloads PDF report

---

## 👥 Team
| Person | Role |
|--------|------|
| Person A | Frontend Lead |
| Person B | Backend Lead |
| Person C | Frontend + Integration |
| Person D | Backend + Scoring Engine |
