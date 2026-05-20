# Q2 — SMP Initiative: ISMP Mentor Feedback & Student Welfare Portal

## Overview

The **ISMP MIS Portal** is a web platform built for SMP at IIT Bombay. Once a semester, first-year students fill a feedback form about their ISMP mentor and their own well-being. The backend stores every response and automatically calculates a distress score. The SMP core team then logs into an admin dashboard, sees which students are flagged, and uses their roll numbers to identify and contact the corresponding ISMP mentor.

The entire system has three parts:
1. A form students fill
2. A backend that saves responses and scores them
3. An admin dashboard for the SMP team to act on the results

---

## The Problem It Solves

Currently the MIS portal is outsourced to a third-party platform. This means student welfare data — which is sensitive — lives on external servers outside SMP's control. Building this portal in-house solves that directly: all data is internalized and stored on infrastructure that SMP owns, and the admin login system ensures that only SMP core team members can ever access it.

---

## Who Uses It

| User | What they do |
|---|---|
| **First-Year Student** | Visits the landing page, fills the feedback form once a semester |
| **SMP Core Team (Admin)** | Opens/closes the form, views all responses, sees flagged students, tracks follow-ups |

---

## Pages on the Website

| Route | Who sees it | What it is |
|---|---|---|
| `/` | Students | Landing page — brief intro, "Fill the Form" button |
| `/feedback` | Students | The actual feedback form |
| `/admin` | SMP Core Team only | Admin dashboard |

---

## How It Works — End to End

```
Admin opens the form window
        ↓
Student visits the landing page (/) → clicks "Fill the Form" → taken to /feedback
        ↓
Student fills the form (roll number, hostel, answers)
        ↓
Backend validates, saves the response, calculates a distress score
        ↓
Response is stored in the database with a flag level (Green / Yellow / Orange / Red)
        ↓
Admin logs into /admin, sees all responses sorted by flag level
        ↓
Admin looks up the roll number → identifies the ISMP mentor → reaches out
```

---

## Feature 1 — Landing Page (`/`)

A simple, clean page that gives the student just enough context before they fill the form. It has:

- A short heading — something like "ISMP Mentor Feedback — Autumn 2025"
- 2–3 lines explaining what the form is, why it exists, and that responses are read only by the SMP core team
- A note on how long it takes ("Under 3 minutes")
- A single **"Fill the Form"** button that routes to `/feedback`
- If the form window is currently closed, the button is replaced with a "Submissions are currently closed" message so students who land on the page outside the submission period aren't confused

No navbar, no footer, no other sections. Just the context and the call to action.

---

## Feature 2 — Form Open/Close Control

The admin has a single toggle in the dashboard to **open** or **close** the submission window.

- When **open**: `/feedback` is accessible and students can submit; the landing page shows the "Fill the Form" button
- When **closed**: `/feedback` shows a locked message; the landing page shows "Submissions are currently closed"

This is controlled by a single boolean value (`form_open`) stored in the database. When the semester's feedback period begins, the admin flips it on. When the deadline passes, they flip it off.

---

## Feature 3 — Student Feedback Form (`/feedback`)

The form is divided into 4 short sections. It is mobile-first since most students will fill it on their phones. A progress bar at the top shows how far through they are. The whole thing takes under 3 minutes.

**Section A — Identity**
- Roll number (required) — used by the admin to trace a flagged response back to the correct ISMP mentor
- Hostel (required, dropdown) — used by the admin to filter and group responses by hostel

**Section B — Mentor Interaction**
- How often did your mentor contact you this semester? (Never / 1–2 times / 3+ times)
- Rate the quality of your interactions (1–5)
- Does your mentor make you feel comfortable discussing problems? (Yes / Somewhat / No)
- Optional open text: anything you want to share about your mentorship experience (max 300 chars)

**Section C — Academic Well-being**
- Are you keeping up with your coursework? (Yes / Struggling a little / Significantly behind)
- Which subjects are you finding difficult? (multi-select: Maths, Physics, Chemistry, Engineering Drawing, etc.)
- Are you attending lectures regularly? (Yes / Mostly / No)

**Section D — Personal Well-being**
- How would you rate your overall stress level? (1–5)
- Are you sleeping and eating okay? (Yes / Mostly / No)
- Do you feel socially connected? (Yes / Somewhat / Feeling isolated)
- Optional open text: anything personal you want to share (max 300 chars)

**Section E — Help**
- Would you like someone from SMP to reach out to you? (Yes / No / Only if needed)
- Preferred contact method: (WhatsApp / Email / In-person)

### Form Rules
- A student can submit **exactly once**. Attempting to resubmit shows "You have already submitted for this semester." Enforced at the database level — not just the frontend.
- The browser auto-saves the form as a draft in localStorage. If the student closes the tab accidentally, their answers are still there when they reopen it.
- The form is only accessible when the admin has opened the window. Outside that window it shows a locked message.

---

## Feature 4 — Distress Scoring (Flagging Engine)

The moment a student submits, the backend runs a simple scoring algorithm on their response. The student never sees this — it happens entirely on the server.

### How the score is calculated

```
Mentor contact = "Never"                  → +2 points
Coursework = "Significantly behind"       → +2 points
Lectures = "No"                           → +1 point
Stress level = 4                          → +1 point
Stress level = 5                          → +3 points
Sleep/eat = "No"                          → +2 points
Social connection = "Feeling isolated"    → +3 points
Open text contains distress keywords      → +3 points
Student said "Yes" to wanting contact     → +2 points
```

### Flag levels

| Score | Flag | What it means |
|---|---|---|
| 0 – 2 | 🟢 Green | All good, no action needed |
| 3 – 5 | 🟡 Yellow | Mild concern, worth monitoring |
| 6 – 8 | 🟠 Orange | Admin should reach out within 48 hours |
| 9 +   | 🔴 Red | Admin should reach out within 24 hours |

### Keyword detection
The open-text fields are scanned server-side for words like:
- "failing", "can't cope", "attendance shortage", "going to drop"
- "depressed", "anxious", "overwhelmed", "can't sleep", "hopeless"
- "no friends", "alone", "homesick", "isolated"

If any are detected, +3 is added to the score. This is a supplement to human review — every Orange and Red response is read by a real admin before action is taken.

The flag level, score, and list of triggered rules are saved alongside the response in the database.

---

## Feature 5 — Admin Dashboard (`/admin`)

### Login
The admin enters a password stored securely as a server environment variable. If correct, a session token is returned and stored in the browser. The dashboard is completely inaccessible without logging in.

### Dashboard Home
The first screen after login shows:
- **4 stat cards**: Total responses / Orange flags / Red flags / Follow-ups pending
- **Bar chart**: Responses broken down by hostel (students self-report their hostel in Section A)
- **Bar chart**: Most commonly cited difficult subjects across all students
- **"Needs attention" panel**: All Red and Orange flagged responses that haven't been marked as followed-up yet, sorted with Red at the top

### Responses Table
A paginated table of every submission (20 per page). Columns:

| Roll No | Hostel | Flag | Stress | Mentor Contact | Coursework | Wants Help | Submitted At | Follow-up |
|---|---|---|---|---|---|---|---|---|

- **Search**: by roll number or hostel
- **Filter**: by flag level, follow-up status, hostel
- **Sort**: by flag level, submission time, stress score
- **Click any row**: opens the full response in a side panel — every answer the student gave, the total score, and which specific rules triggered the flag

### Follow-up Tracking
Once a team member has contacted a student, they mark the response as:
- **Contacted** — reached out, waiting to hear back
- **Resolved** — student is okay
- **Escalated** — referred to counsellor or faculty advisor

This status is visible in the table so the team always knows what has been acted on and what hasn't.

### Export CSV
A single button downloads all responses as a CSV file — roll number, hostel, all answers, flag level, score, follow-up status. Useful for SMP council meetings or semester archiving.

---

## Database Schema

Three tables.

### `feedback_responses`
```sql
id                  SERIAL PRIMARY KEY
roll_number         TEXT NOT NULL UNIQUE
hostel              TEXT NOT NULL
submitted_at        TIMESTAMP DEFAULT now()

-- Section B
mentor_contact_freq TEXT       -- 'never' | '1-2' | '3+'
mentor_rating       INTEGER    -- 1–5
mentor_comfort      TEXT       -- 'yes' | 'somewhat' | 'no'
mentor_open_text    TEXT

-- Section C
academic_status     TEXT       -- 'keeping_up' | 'struggling' | 'behind'
difficult_subjects  TEXT       -- JSON array e.g. '["Maths","Physics"]'
lecture_attendance  TEXT       -- 'yes' | 'mostly' | 'no'

-- Section D
stress_level        INTEGER    -- 1–5
sleep_eat_ok        TEXT       -- 'yes' | 'mostly' | 'no'
social_connection   TEXT       -- 'yes' | 'somewhat' | 'isolated'
personal_open_text  TEXT

-- Section E
wants_contact       TEXT       -- 'yes' | 'no' | 'if_needed'
preferred_contact   TEXT       -- 'whatsapp' | 'email' | 'in_person'

-- Computed by backend on submission
flag_score          INTEGER
flag_level          TEXT       -- 'green' | 'yellow' | 'orange' | 'red'
triggered_rules     TEXT       -- JSON array of rules that fired

-- Updated by admin after follow-up
follow_up_status    TEXT DEFAULT 'none'
                    -- 'none' | 'contacted' | 'resolved' | 'escalated'
```

### `admin_users`
```sql
id            SERIAL PRIMARY KEY
email         TEXT NOT NULL UNIQUE
password_hash TEXT NOT NULL
created_at    TIMESTAMP DEFAULT now()
```

### `form_settings`
```sql
id          SERIAL PRIMARY KEY
form_open   BOOLEAN DEFAULT false
```
*One row only. Admin flips `form_open` to open or close submissions.*

---

## API Endpoints

### Student-facing (no login required)
```
GET    /api/form/status            Is the form currently open?
GET    /api/form/check/:rollNo     Has this roll number already submitted?
POST   /api/form/submit            Submit the form
```

### Admin (login required)
```
POST   /api/admin/login            Log in

PATCH  /api/admin/form             Open or close the submission window

GET    /api/admin/responses        Paginated list with search, filter, sort
GET    /api/admin/responses/:id    Full detail for one response
PATCH  /api/admin/responses/:id    Update follow-up status

GET    /api/admin/stats            Aggregate numbers for the dashboard
GET    /api/admin/export/csv       Download all responses as CSV
```

9 endpoints total.

---

## Privacy & Security

| Risk | How it's handled |
|---|---|
| Admin password exposed | Stored as a server environment variable, never in code or the repo |
| Someone submits on behalf of another student | Roll number has a UNIQUE constraint — one submission per roll number, enforced at DB level |
| SQL injection | All queries use parameterized statements — no raw string building |
| Sensitive open-text visible to anyone | Only accessible to logged-in admins |
| Form accessed outside the submission window | Backend checks `form_open` on every submission attempt and rejects if closed |

---

## What Could Go Wrong

**Students don't fill the form**
Share the link via WhatsApp broadcast and email. Mentors remind their mentees. The form takes 3 minutes and the progress bar makes it feel manageable.

**Students are dishonest to avoid being contacted**
Some will be. The system is a signal, not a verdict. Every flag is reviewed by a human admin who uses judgment, not just the score.

**Backend goes down while students are submitting**
localStorage auto-save means no answers are lost on the student's side. They just try again when the server is back.

**Too many flags to action**
Red flags first (24hr target), Orange second (48hr target). Yellow and Green require no outreach — visible in the dashboard but not urgent.

---

## Implementation Plan

### Phase 1 — Everything needed to ship (4–6 weeks)
- [ ] Landing page (React, simple)
- [ ] Student feedback form (React, mobile-first)
- [ ] Form submission API with validation and duplicate prevention
- [ ] Flagging/scoring engine
- [ ] Admin login
- [ ] Dashboard home with stat cards and charts
- [ ] Responses table with search, filter, sort, and detail view
- [ ] Follow-up status update
- [ ] CSV export
- [ ] Form open/close toggle

### Phase 2 — Nice to have later
- [ ] Email notification to admin when a Red flag is submitted
- [ ] Semester archiving so old responses are stored separately
- [ ] IITB SSO login so students authenticate with their IITB credentials instead of entering a roll number manually

---

## Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Frontend | React + Vite + Tailwind CSS | Fast to build, fully responsive, same stack as InnovateFest |
| Backend | Node.js + Express | Simple, minimal setup, easy to add routes |
| Database | PostgreSQL | Handles multiple admin users writing at the same time; production-grade |
| Auth | JWT token | Lightweight, doesn't require a session database |
| Hosting | IITB servers or private VPS | Student data should not leave institute infrastructure |

---

## Why This Initiative Matters

The current mentor system works only as well as each individual mentor's initiative. Students who are genuinely struggling are also the least likely to ask for help. This portal creates a simple, structured path for students to signal how they're doing — and makes it impossible for the SMP team to miss someone who needs attention. The roll number and hostel in every response means the team can immediately identify which ISMP mentor to contact and group patterns by hostel, making follow-up fast and targeted rather than a manual search through spreadsheets.
