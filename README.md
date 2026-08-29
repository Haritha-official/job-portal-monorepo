# JobPortal

A full-stack job portal where companies post jobs and job seekers apply — built as a learning project to practice the full flow of a production web app: database design, REST API design, React frontend, role-based access, file uploads, and real deployment.

**Live demo:** https://job-portal-monorepo-omega.vercel.app

> Note: the backend runs on Railway's free tier and the database is on Supabase's free tier — both may take a few seconds to spin back up if they've been idle, and Supabase auto-pauses after a week of no traffic. If the app looks broken on first load, give it a moment and refresh.

---

## Features

- **Two account types** — job seekers and companies, chosen at signup, with different navigation and permissions for each
- **Job seekers can:**
  - Browse and filter jobs by title, location, and type
  - Build a profile: skills, job type preference, fresher/experienced status
  - Upload a resume (PDF/DOC/DOCX)
  - See which of a job's required skills match their own, highlighted in green
  - Apply to jobs and track application status
- **Companies can:**
  - Create a company profile
  - Post jobs with required skills, salary, location, and type
  - Delete their own job postings
  - View and manage applicants to their jobs (accept/reject)
  - Only see applications to *their own* jobs, not everyone else's
- **Auth** — signup/login with hashed passwords (bcrypt), profile dropdown menu

## Tech Stack

**Frontend**
- React (Vite)
- React Router
- Vanilla CSS

**Backend**
- Node.js + Express
- PostgreSQL (hosted on Supabase)
- `pg` for queries
- `bcryptjs` for password hashing
- `multer` for resume file uploads

**Deployment**
- Frontend: Vercel
- Backend: Railway
- Database: Supabase (Postgres, connection pooler for IPv4 compatibility)

## Project Structure

This is a monorepo with two independently deployable apps:

```
job-portal-monorepo/
├── job-portal/           # React frontend (Vite)
│   └── src/
│       ├── api/          # API client (fetch wrapper)
│       ├── components/   # Navbar, JobCard, ProfileMenu, StatusBadge
│       ├── pages/         # JobsPage, JobDetailPage, CompaniesPage,
│       │                  # PostJobPage, PostCompanyPage, ApplicationsPage,
│       │                  # LoginPage, SignupPage, ProfilePage
│       ├── currentUser.js # Lightweight client-side "who's logged in" helper
│       └── skillMatch.js  # Skill-matching logic (job skills vs profile skills)
│
└── job-portal-api/       # Express backend
    └── src/
        ├── routes/        # jobs, companies, applications, users
        ├── db.js          # Postgres connection (pg Pool, SSL enabled)
        └── index.js        # Express app entry point
```

## Database Schema (high level)

- **users** — id, name, email, password (hashed), role (`jobseeker` | `company`), company_id (FK, for company accounts), skills, is_fresher, job_type_preference, resume_filename, resume_path
- **companies** — id, name, location, description, website
- **jobs** — id, title, description, location, salary, type, company_id (FK), skills
- **applications** — id, user_id (FK), job_id (FK), status (`pending` | `accepted` | `rejected`), applied_at

## Running Locally

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/job-portal-monorepo.git
cd job-portal-monorepo
```

### 2. Backend setup

```bash
cd job-portal-api
npm install
```

Create a `.env` file in `job-portal-api/`:

```
DB_HOST=your-supabase-pooler-host
DB_PORT=6543
DB_NAME=postgres
DB_USER=postgres.your-project-ref
DB_PASSWORD=your-db-password
PORT=8080
```

Run the SQL migrations in your Supabase SQL editor (create `users`, `companies`, `jobs`, `applications` tables — see Database Schema above for columns).

Start the server:
```bash
npm start
```

### 3. Frontend setup

```bash
cd job-portal
npm install
```

Create a `.env` file in `job-portal/` (optional for local dev — defaults to `localhost:8080` if omitted):
```
VITE_API_URL=http://localhost:8080
```

Start the dev server:
```bash
npm run dev
```

## API Overview

| Method | Route | Description |
|---|---|---|
| GET | `/jobs` | List all jobs (optional `?location=` filter) |
| GET | `/jobs/:id` | Get one job |
| POST | `/jobs` | Create a job (company only) |
| DELETE | `/jobs/:id` | Delete a job |
| GET | `/companies` | List all companies |
| POST | `/companies` | Create a company, optionally links it to `owner_user_id` |
| GET | `/applications/user/:user_id` | A job seeker's own applications |
| GET | `/applications/company/:company_id` | Applications to a company's jobs |
| POST | `/applications` | Apply to a job |
| PUT | `/applications/:id` | Update application status |
| POST | `/users` | Sign up |
| POST | `/users/login` | Log in |
| PUT | `/users/:id` | Update job-seeker profile fields |
| POST | `/users/:id/resume` | Upload a resume file |
| GET | `/users/:id/resume` | Download a resume file |

## Known Limitations

Being upfront about these since they're a natural next-steps list, not oversights:

- **No JWT/session tokens.** Login checks the password once; after that, the frontend just remembers who's logged in via `localStorage`. Role checks (e.g. "only companies can post jobs") are enforced in the UI and by the backend trusting the `user_id`/`company_id` sent by the client — not by cryptographically verifying who's making the request. Fine for a demo; a production version would add JWTs so the backend can verify identity on every request instead of trusting the client.
- **Resume storage is ephemeral in production.** Files are saved to local disk on the backend, which Railway wipes on every redeploy. A production version would use cloud storage (e.g. Supabase Storage or S3).
- **No email verification, password reset, or rate limiting.**

## What I Learned

This project was my first time handling the full stack end-to-end, including a real deployment — connecting a Vite frontend, an Express API, and a hosted Postgres database across three separate platforms (Vercel, Railway, Supabase). Along the way I worked through practical issues you don't hit in local development: IPv6 vs IPv4 connectivity between hosts, SSL requirements for external DB connections, Vite's build-time (not runtime) environment variables, and browser mixed-content blocking on HTTP vs HTTPS requests.
