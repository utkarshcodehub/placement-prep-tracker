# Placement Prep Roadmap Tracker

> AI generates a personalized placement preparation roadmap based on your target role, companies, and skill gaps. Then tracks your sessions, identifies weak areas, and briefs you on what to work on each day.

🔗 **Live Demo:** https://placement-prep-tracker-pi.vercel.app/


---

## Overview

Generic placement prep advice is everywhere. What's missing is a system that knows *your* profile — your target companies, your current strengths, your weak areas — and builds a prep plan around that, then adapts as you progress.

Placement Prep Roadmap Tracker does this in three layers:

1. **Onboarding pipeline** — collects role, companies, skills, weak areas, and timeline
2. **AI roadmap generation** — produces 20–25 company-aware, role-specific tasks across DSA, System Design, Behavioral, Domain Knowledge, and Projects
3. **Daily intelligence** — as you log sessions and mark tasks done, the AI generates a daily focus brief and gap analysis calibrated to your actual progress

---

## Features

- **Personalized roadmap generation** — not a generic checklist; tasks are weighted by what matters for your specific target companies and role
- **Category progress rings** — visual completion tracking across DSA / System Design / Behavioral / Domain Knowledge / Projects
- **Daily focus brief** — AI tells you exactly what to work on today based on remaining timeline and current gaps
- **Session logger** — log study sessions with topic, category, duration, and notes
- **Gap analysis** — AI reads all completed vs pending tasks and surfaces critical weak areas with urgency ratings
- **Persistent state** — full profile, roadmap, and session history stored in Supabase

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + Tailwind CSS |
| Backend | FastAPI (Python) |
| AI | Groq API — Llama 3.3 70B |
| Database | Supabase (PostgreSQL) |
| Deployment | Vercel (frontend) + Render (backend) |

---

## Architecture

```
Onboarding form (3 steps)
        ↓
POST /roadmap/generate → save profile to Supabase
        ↓
Groq LLM → 20-25 structured roadmap items
        ↓
Items saved to Supabase roadmap_items table
        ↓
Dashboard loads → GET /roadmap/{profile_id}
        ↓
User logs sessions → POST /sessions/log
User completes items → PATCH /roadmap/{item_id}/complete
        ↓
POST /roadmap/daily-focus → Groq reads progress → today's brief
POST /roadmap/analyze-gaps → Groq reads all data → gap report
```

---

## Database Schema

```sql
create table profiles (
  id text primary key,
  name text,
  target_role text,
  target_companies text[],
  current_skills text[],
  weak_areas text[],
  timeline_days int,
  created_at timestamp default now()
);

create table roadmap_items (
  id uuid primary key default gen_random_uuid(),
  profile_id text references profiles(id),
  category text,
  topic text,
  task text,
  priority text,         -- high | medium | low
  estimated_hours int,
  is_completed boolean default false,
  created_at timestamp default now()
);

create table sessions (
  id uuid primary key default gen_random_uuid(),
  profile_id text references profiles(id),
  topic text,
  category text,
  duration_minutes int,
  notes text,
  logged_at timestamp default now()
);
```

---

## Setup

### Backend

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Fill in GROQ_API_KEY, SUPABASE_URL, SUPABASE_KEY
uvicorn main:app --reload
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Set VITE_API_URL=http://localhost:8000
npm run dev
```

### Supabase Setup

1. Create a new Supabase project
2. Run the SQL schema above in the SQL Editor
3. Disable Row Level Security on all three tables (for dev):
   ```sql
   alter table profiles disable row level security;
   alter table roadmap_items disable row level security;
   alter table sessions disable row level security;
   ```
4. Copy the project URL and anon key to your `.env`

### Environment Variables

**Backend `.env`:**
```
GROQ_API_KEY=your_groq_api_key
SUPABASE_URL=https://yourproject.supabase.co
SUPABASE_KEY=your_supabase_anon_key
```

**Frontend `.env`:**
```
VITE_API_URL=http://localhost:8000
```

---

## API Reference

### `POST /roadmap/generate`
Saves profile and generates AI roadmap. Clears any existing roadmap for the profile before inserting new items.

### `GET /roadmap/{profile_id}`
Returns all roadmap items for a profile.

### `PATCH /roadmap/{item_id}/complete`
Marks a roadmap item as completed.

### `POST /roadmap/daily-focus`
Reads profile, full roadmap, and recent sessions — returns AI-generated daily brief with focus areas, duration suggestions, topics to avoid, and a daily tip.

### `POST /roadmap/analyze-gaps`
Reads roadmap completion state and session history — returns critical gaps, neglected categories, strongest area, and overall health status.

### `POST /sessions/log`
Logs a study session with topic, category, duration, and optional notes.

### `GET /sessions/{profile_id}`
Returns all sessions for a profile in reverse chronological order.

### `GET /profile/{profile_id}`
Returns profile metadata.

---

## Project Structure

```
placement-prep-tracker/
├── backend/
│   ├── main.py
│   ├── routers/
│   │   ├── roadmap.py
│   │   ├── sessions.py
│   │   └── profile.py
│   ├── services/
│   │   ├── ai.py          # generate_roadmap_ai, generate_daily_focus_ai, analyze_gaps_ai
│   │   └── db.py          # Supabase client
│   └── requirements.txt
└── frontend/
    └── src/
        ├── App.jsx
        ├── api.js
        ├── hooks/
        │   └── useProfile.js
        ├── pages/
        │   ├── Onboarding.jsx
        │   └── Dashboard.jsx
        └── components/
            ├── RoadmapBoard.jsx
            ├── DailyFocus.jsx
            ├── SessionLogger.jsx
            └── GapAnalysis.jsx
```

---

## UI Design

Dark navy + electric indigo. Mission-control aesthetic — structured, dense, serious. Category progress displayed as inline bar strips in the header. Roadmap rendered as a filterable card grid grouped by category with priority color-coded top borders.

---

