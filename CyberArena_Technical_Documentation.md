# CyberArena — Technical Documentation & Architecture Guide

> A comprehensive cybersecurity awareness and education platform built with React, Tailwind CSS, and Lovable Cloud (Supabase).

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Project Structure](#3-project-structure)
4. [Frontend Architecture](#4-frontend-architecture)
5. [Backend & Database (Lovable Cloud / Supabase)](#5-backend--database)
6. [How Frontend Connects to Backend](#6-how-frontend-connects-to-backend)
7. [Authentication Flow](#7-authentication-flow)
8. [Data Flow: Playing a Game → Leaderboard](#8-data-flow-playing-a-game--leaderboard)
9. [Pages & Components Breakdown](#9-pages--components-breakdown)
10. [External APIs Used](#10-external-apis-used)
11. [State Management](#11-state-management)
12. [Database Schema](#12-database-schema)
13. [How to Run Locally](#13-how-to-run-locally)
14. [Security Considerations](#14-security-considerations)
15. [File-by-File Reference](#15-file-by-file-reference)

---

## 1. Project Overview

**CyberArena** is an interactive web application that teaches cybersecurity concepts through:
- **17 Learning Modules** — covering threats, defense, techniques, and fundamentals
- **5 Interactive Games** — Phishing Detector, Password Builder, Social Engineering, Topic-Based Cyber Trivia, Network Defense
- **Live Threat Intelligence Dashboard** — real vulnerability data from the National Vulnerability Database (NVD)
- **Leaderboard** — persistent score tracking across authenticated users
- **User Profiles** — progress tracking, badges, and skill levels

---

## 2. Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend Framework** | React 18 | Component-based UI |
| **Language** | TypeScript 5 | Type-safe development |
| **Styling** | Tailwind CSS 3 | Utility-first CSS framework |
| **UI Components** | shadcn/ui (Radix UI) | Accessible component primitives |
| **Build Tool** | Vite 5 | Fast dev server & bundler |
| **Routing** | React Router DOM 6 | Client-side page navigation |
| **Data Fetching** | TanStack React Query 5 | Server state management & caching |
| **Charts** | Recharts 2 | Data visualization (Threat Dashboard, Profile) |
| **Backend** | Lovable Cloud (Supabase) | Auth, database, real-time |
| **Icons** | Lucide React | SVG icon library |
| **Notifications** | Sonner + Radix Toast | Toast notifications |

---

## 3. Project Structure

```
src/
├── App.tsx                          # Root component — routing, providers
├── main.tsx                         # Entry point — renders App into DOM
├── index.css                        # Global styles, CSS variables, Tailwind
│
├── pages/                           # Route-level page components
│   ├── Home.tsx                     # Landing page with animated hero
│   ├── Learn.tsx                    # 17 learning modules with Wikipedia content
│   ├── Games.tsx                    # 5 interactive cybersecurity games
│   ├── ThreatDashboard.tsx          # Live threat intelligence dashboard
│   ├── Profile.tsx                  # User progress, badges, charts
│   ├── Leaderboard.tsx              # Global leaderboard from database
│   ├── Auth.tsx                     # Login / Signup / Google OAuth
│   └── NotFound.tsx                 # 404 page
│
├── components/
│   ├── Navbar.tsx                   # Navigation bar with auth-aware links
│   ├── NavLink.tsx                  # Active-state navigation link
│   ├── NetworkDefenseGame.tsx       # Network Defense game component
│   └── ui/                          # shadcn/ui component library (40+ components)
│
├── contexts/
│   ├── AuthContext.tsx              # Authentication state & methods
│   └── ProgressContext.tsx          # Progress tracking, badges, scores
│
├── lib/
│   ├── api/
│   │   ├── learnApi.ts             # Learning topics + Wikipedia API
│   │   ├── quizApi.ts              # Phishing emails, social scenarios, trivia
│   │   └── threatApi.ts            # NVD API for vulnerability data
│   ├── data/
│   │   └── topicQuestions.ts       # Pre-coded 100+ questions per topic
│   └── utils.ts                    # Utility functions (cn, etc.)
│
├── integrations/
│   ├── supabase/
│   │   ├── client.ts               # Supabase client instance (auto-generated)
│   │   └── types.ts                # Database type definitions (auto-generated)
│   └── lovable/
│       └── index.ts                # Lovable Cloud auth helpers (Google OAuth)
│
├── hooks/
│   ├── use-mobile.tsx              # Responsive breakpoint hook
│   └── use-toast.ts                # Toast notification hook
│
└── test/
    ├── setup.ts                    # Test configuration
    └── example.test.ts             # Example test
```

---

## 4. Frontend Architecture

### Provider Hierarchy (App.tsx)

The application wraps all pages in a nested provider structure:

```
QueryClientProvider          ← React Query (data fetching cache)
  └── TooltipProvider        ← Tooltip accessibility
    └── BrowserRouter        ← Client-side routing
      └── AuthProvider       ← Authentication state (user, session)
        └── ProgressProvider ← Game scores, badges, modules
          └── <Routes>       ← Page components
```

**Why this order matters:**
- `AuthProvider` needs `BrowserRouter` (for redirects after login)
- `ProgressProvider` needs `AuthProvider` (to save scores to the database for logged-in users)
- Both need `QueryClientProvider` for data fetching

### Routing

| Path | Component | Description |
|------|-----------|-------------|
| `/` | `Home` | Landing page |
| `/learn` | `Learn` | Learning modules |
| `/games` | `Games` | Interactive games |
| `/dashboard` | `ThreatDashboard` | Threat intelligence |
| `/profile` | `Profile` | User progress |
| `/leaderboard` | `Leaderboard` | Global scores |
| `/auth` | `Auth` | Login/signup |
| `*` | `NotFound` | 404 page |

---

## 5. Backend & Database

### What is Lovable Cloud?

Lovable Cloud is the backend service that powers this application. Under the hood, it uses **Supabase** (an open-source Firebase alternative built on PostgreSQL). It provides:

1. **Authentication** — Email/password signup, Google OAuth
2. **PostgreSQL Database** — Stores user profiles and leaderboard scores
3. **Row Level Security (RLS)** — Database-level access control
4. **Auto-generated API** — RESTful API from database tables

### How the Database Works

The database has **2 tables**:

#### `profiles` table
Stores user information created on signup.

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID (PK) | Auto-generated unique ID |
| `user_id` | UUID (FK → auth.users) | Links to authenticated user |
| `username` | text | Display name chosen at signup |
| `avatar_url` | text (nullable) | Profile picture URL |
| `total_points` | integer | Cumulative score across all games |
| `games_played` | integer | Total number of games completed |
| `created_at` | timestamp | Account creation time |
| `updated_at` | timestamp | Last profile update time |

#### `leaderboard` table
Stores individual game scores.

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID (PK) | Auto-generated unique ID |
| `user_id` | UUID (FK → auth.users) | The player |
| `game_name` | text | Which game (phishing, password, social, trivia, network) |
| `score` | integer | Score achieved (0-100) |
| `created_at` | timestamp | When the score was recorded |

---

## 6. How Frontend Connects to Backend

### Connection Setup

The frontend connects to the backend through the **Supabase JavaScript SDK**:

```typescript
// src/integrations/supabase/client.ts (auto-generated — DO NOT EDIT)
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;        // Backend API URL
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY; // Public API key

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,       // Sessions persist in browser
    persistSession: true,        // User stays logged in
    autoRefreshToken: true,      // Tokens auto-refresh before expiry
  }
});
```

**Environment variables** (stored in `.env`, auto-managed):
- `VITE_SUPABASE_URL` — The backend API endpoint
- `VITE_SUPABASE_PUBLISHABLE_KEY` — Public anonymous key (safe to expose)
- `VITE_SUPABASE_PROJECT_ID` — Project identifier

### How Data Flows Between Frontend and Backend

```
┌─────────────┐     HTTPS/REST      ┌──────────────────┐     SQL      ┌────────────┐
│   React App │  ←─────────────────→ │  Supabase API    │ ←──────────→ │ PostgreSQL │
│  (Browser)  │   supabase-js SDK    │  (Auth + REST)   │   via RLS    │  Database  │
└─────────────┘                      └──────────────────┘              └────────────┘
```

**Example: Saving a game score**

```typescript
// In ProgressContext.tsx — when a game ends:
const { data: { user } } = await supabase.auth.getUser();  // 1. Get logged-in user
if (user) {
  await supabase.from('leaderboard').insert({               // 2. INSERT into leaderboard
    user_id: user.id,
    game_name: score.gameId,    // e.g., 'phishing'
    score: score.score,         // e.g., 85
  });
  await supabase.from('profiles').update({                  // 3. UPDATE profile totals
    total_points: newTotal,
    games_played: newCount,
  }).eq('user_id', user.id);
}
```

**Example: Fetching leaderboard**

```typescript
// In Leaderboard.tsx:
const { data: scores } = await supabase
  .from('leaderboard')
  .select('user_id, game_name, score');  // 1. SELECT all scores

const { data: profiles } = await supabase
  .from('profiles')
  .select('user_id, username')           // 2. Get usernames
  .in('user_id', userIds);               // 3. Only for users with scores
```

---

## 7. Authentication Flow

### Email/Password Signup

```
User fills form → signUp(email, password, username)
  → supabase.auth.signUp({ email, password, options: { data: { username } } })
  → Supabase creates user in auth.users table
  → Database trigger creates row in profiles table
  → Confirmation email sent
  → User confirms email → Can now sign in
```

### Email/Password Sign In

```
User fills form → signIn(email, password)
  → supabase.auth.signInWithPassword({ email, password })
  → Supabase returns JWT session token
  → Token stored in localStorage
  → AuthContext updates → user state propagates to all components
  → Navigate to home page
```

### Google OAuth

```
User clicks "Sign in with Google"
  → lovable.auth.signInWithOAuth("google", { redirect_uri })
  → Redirects to Google consent screen
  → Google returns authorization code
  → Supabase exchanges code for session
  → Redirects back to app with session
  → AuthContext picks up session via onAuthStateChange listener
```

### Session Persistence

```typescript
// AuthContext.tsx — runs on app startup:
useEffect(() => {
  // 1. Listen for auth changes (login, logout, token refresh)
  supabase.auth.onAuthStateChange((_event, session) => {
    setSession(session);
    setUser(session?.user ?? null);
  });

  // 2. Check if there's an existing session in localStorage
  supabase.auth.getSession().then(({ data: { session } }) => {
    setSession(session);
    setUser(session?.user ?? null);
  });
}, []);
```

---

## 8. Data Flow: Playing a Game → Leaderboard

Here's the complete journey when a user plays the Phishing Detector game:

```
1. USER OPENS GAMES PAGE (/games)
   └→ Games.tsx renders 5 game cards

2. USER CLICKS "PHISHING DETECTOR"
   └→ PhishingGame component mounts
   └→ getPhishingEmails(7) called → picks 7 random emails from 20-email pool
   └→ Mix of ~60% phishing + ~40% legitimate emails

3. USER PLAYS (identifies each email as phishing or legitimate)
   └→ Each answer: score incremented if correct, feedback shown
   └→ After 7 emails: game ends

4. GAME ENDS → SCORE SAVED
   └→ addGameScore() called in ProgressContext
   │
   ├→ LOCAL: Updates React state (gameScores array, totalPoints)
   │         Saves to localStorage for offline persistence
   │
   └→ CLOUD: If user is logged in:
             supabase.from('leaderboard').insert({ user_id, game_name: 'phishing', score: 85 })
             supabase.from('profiles').update({ total_points, games_played })

5. USER VISITS LEADERBOARD (/leaderboard)
   └→ Leaderboard.tsx fetches from database
   └→ Aggregates scores by user_id
   └→ Fetches usernames from profiles table
   └→ Sorts by total_score descending
   └→ Displays top 50 players with rank icons
```

---

## 9. Pages & Components Breakdown

### Home Page (`Home.tsx`)
- **Matrix Rain Animation**: Canvas-based falling characters (binary + katakana)
- **Hero Section**: Animated shield icon, tagline, CTA buttons
- **Feature Cards**: 4 glass-morphism cards describing platform capabilities

### Learn Page (`Learn.tsx`)
- **4 Category Tabs**: Threats (7), Defense (5), Techniques (4), Fundamentals (3)
- **17 Topic Cards**: Each expandable with:
  - **Wikipedia Content**: Fetched live via `fetchWikiSummary(slug)` from Wikipedia REST API
  - **Prevention Tips**: Curated actionable advice
  - **Quiz**: 2 multiple-choice questions per topic
- **Progress Tracking**: Completed modules marked with checkmarks

### Games Page (`Games.tsx`)
Contains 5 self-contained game components:

| Game | Component | Question Source | Scoring |
|------|-----------|----------------|---------|
| Phishing Detector | `PhishingGame` | 20 pre-coded emails, 7 random per game | Correct IDs / total × 100 |
| Password Builder | `PasswordGame` | N/A — real-time password analysis | 6 criteria checklist (0-100%) |
| Social Engineering | `SocialEngineeringGame` | 10 pre-coded scenarios, 5 random per game | 100 - average risk score |
| Cyber Trivia | `CyberTriviaGame` | 100+ pre-coded questions per topic (17 topics) | Correct / 10 × 100 |
| Network Defense | `NetworkDefenseGame` | Procedurally generated attacks | Blocked attacks × 10, 60-sec timer |

### Threat Dashboard (`ThreatDashboard.tsx`)
- **Threat Explainers**: 6 threat types explained in plain language
- **Live Stats Cards**: Total CVEs, Critical, High, Medium+Low counts
- **Live Attack Feed**: Simulated real-time attacks (new attack every 2.5-4.5 seconds)
- **Trend Chart**: Stacked area chart of vulnerabilities by month
- **Attack Vector Pie Chart**: How attacks happen (Network, Local, etc.)
- **Severity Guide**: Color-coded severity explanations
- **Safety Tips**: 6 actionable tips for staying safe online
- **Data Source**: NVD API (falls back to sample data if API unavailable)

### Leaderboard (`Leaderboard.tsx`)
- Fetches scores from `leaderboard` table
- Aggregates by user, joins with `profiles` for usernames
- Filterable by game type (All, Phishing, Password, Social, Trivia, Network)
- Top 3 get crown/medal icons

### Profile (`Profile.tsx`)
- Stats row: Total Points, Modules Done, Badges Earned, Games Played
- Skill Level progress bar (Novice → Apprentice → Defender → Guardian → Cyber Warrior)
- Badge grid: 6 badges, earned ones highlighted
- Game Performance bar chart (last 10 games)
- Quiz Results history

### Auth (`Auth.tsx`)
- Toggle between Sign In / Sign Up
- Email + Password form
- Google OAuth button
- Error/success messaging
- Post-signup email confirmation flow

---

## 10. External APIs Used

| API | URL | Purpose | Auth Required? |
|-----|-----|---------|----------------|
| **NVD (National Vulnerability Database)** | `services.nvd.nist.gov/rest/json/cves/2.0` | Live CVE vulnerability data | No (free, rate-limited) |
| **Wikipedia REST API** | `en.wikipedia.org/api/rest_v1/page/summary/{slug}` | Learning module content + images | No (free, CORS-friendly) |
| **Open Trivia DB** | `opentdb.com/api.php` | Fallback trivia questions | No (free) |

### NVD API Call (`threatApi.ts`)

```typescript
// Fetches CVEs from last 3 months
const res = await fetch(
  `https://services.nvd.nist.gov/rest/json/cves/2.0?pubStartDate=${start}&pubEndDate=${end}&resultsPerPage=200`
);
// Processes CVSS scores, severity, attack vectors
// Returns: totalCVEs, severity counts, trend data, attack vector distribution
```

### Wikipedia API Call (`learnApi.ts`)

```typescript
// Fetches summary for a cybersecurity topic
const res = await fetch(
  `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`
);
// Returns: title, extract (summary text), thumbnail image, full article URL
```

---

## 11. State Management

### Two-Layer State Architecture

```
┌─────────────────────────────────────────────────────┐
│                    REACT STATE                       │
│                                                      │
│  AuthContext        ProgressContext                   │
│  ├── user           ├── completedModules[]           │
│  ├── session        ├── quizResults[]                │
│  ├── loading        ├── gameScores[]                 │
│  ├── signUp()       ├── badges[]                     │
│  ├── signIn()       ├── totalPoints                  │
│  └── signOut()      ├── addGameScore()  ──────┐      │
│                     ├── earnBadge()           │      │
│                     └── completeModule()      │      │
│                                               │      │
│  localStorage (offline persistence)           │      │
│  └── 'cyberarena-progress' (JSON)             │      │
│                                               │      │
└───────────────────────────────────────────────┼──────┘
                                                │
                                                ▼
┌─────────────────────────────────────────────────────┐
│                 SUPABASE DATABASE                     │
│                                                      │
│  leaderboard table   profiles table                  │
│  ├── user_id         ├── user_id                     │
│  ├── game_name       ├── username                    │
│  ├── score           ├── total_points                │
│  └── created_at      └── games_played                │
│                                                      │
│  (Only synced when user is authenticated)            │
└─────────────────────────────────────────────────────┘
```

**Key design decision**: Progress is stored in **both** localStorage (for instant access, offline play) and the database (for leaderboard persistence). This means:
- Users can play games without logging in (scores saved locally)
- Logged-in users get their scores on the global leaderboard
- Local progress persists across browser sessions

---

## 12. Database Schema

### SQL Migration (auto-applied)

```sql
-- Profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL,
  avatar_url TEXT,
  total_points INTEGER DEFAULT 0,
  games_played INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Leaderboard table
CREATE TABLE public.leaderboard (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  game_name TEXT NOT NULL,
  score INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboard ENABLE ROW LEVEL SECURITY;

-- Policies: Anyone can read, only own user can insert/update
CREATE POLICY "Public read" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Own insert" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own update" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Public read" ON public.leaderboard FOR SELECT USING (true);
CREATE POLICY "Own insert" ON public.leaderboard FOR INSERT WITH CHECK (auth.uid() = user_id);
```

### Type Safety

The `src/integrations/supabase/types.ts` file is **auto-generated** from the database schema. It provides TypeScript types for all tables, ensuring compile-time safety:

```typescript
// Auto-generated — example usage:
import { Tables } from '@/integrations/supabase/types';

type Profile = Tables<'profiles'>;
// → { id: string; user_id: string; username: string; total_points: number | null; ... }
```

---

## 13. How to Run Locally

### Prerequisites
- **Node.js** 18+ (or Bun)
- **npm** or **bun** package manager

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Create .env file with your Supabase credentials
#    (These are provided automatically in Lovable)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key
VITE_SUPABASE_PROJECT_ID=your-project-id

# 3. Start development server
npm run dev

# 4. Open http://localhost:8080
```

### Build for Production

```bash
npm run build     # Outputs to dist/
npm run preview   # Preview production build
```

### Run Tests

```bash
npm test          # Run once
npm run test:watch  # Watch mode
```

---

## 14. Security Considerations

1. **Row Level Security (RLS)**: All database tables have RLS enabled. Users can only insert/update their own data, but anyone can read (for leaderboard).

2. **No secrets in code**: The `VITE_SUPABASE_PUBLISHABLE_KEY` is a **public** anonymous key — safe to expose. All access control is enforced server-side via RLS.

3. **JWT Authentication**: Sessions use JWTs stored in localStorage, auto-refreshed by the Supabase SDK.

4. **Google OAuth**: Handled entirely by Supabase/Lovable Cloud — no client secrets are exposed.

5. **API Keys**: No API keys are needed for NVD or Wikipedia (both are free public APIs).

6. **Input Validation**: All database operations use parameterized queries via the Supabase SDK (prevents SQL injection).

---

## 15. File-by-File Reference

| File | Lines | Purpose |
|------|-------|---------|
| `src/App.tsx` | 45 | Root: providers, routing, navbar |
| `src/main.tsx` | 5 | Entry point: renders App |
| `src/index.css` | ~200 | CSS variables, global styles, custom classes |
| `src/pages/Home.tsx` | 158 | Landing page with matrix animation |
| `src/pages/Learn.tsx` | 216 | 17 learning modules with wiki content |
| `src/pages/Games.tsx` | 441 | 5 game components + game selection grid |
| `src/pages/ThreatDashboard.tsx` | 424 | Threat intel with live feed + charts |
| `src/pages/Profile.tsx` | 113 | User progress dashboard |
| `src/pages/Leaderboard.tsx` | 146 | Global score rankings |
| `src/pages/Auth.tsx` | 152 | Login/signup/Google OAuth |
| `src/contexts/AuthContext.tsx` | 69 | Auth state management |
| `src/contexts/ProgressContext.tsx` | 165 | Progress, scores, badges |
| `src/lib/api/learnApi.ts` | 233 | 17 topics + Wikipedia API |
| `src/lib/api/quizApi.ts` | 211 | Phishing emails, social scenarios |
| `src/lib/api/threatApi.ts` | 134 | NVD vulnerability data fetcher |
| `src/lib/data/topicQuestions.ts` | 1000+ | Pre-coded question bank (100+/topic) |
| `src/components/NetworkDefenseGame.tsx` | ~200 | Network defense game logic |
| `src/components/Navbar.tsx` | ~80 | Navigation with auth-aware links |
| `src/integrations/supabase/client.ts` | 17 | Supabase SDK client (auto-generated) |
| `src/integrations/supabase/types.ts` | 206 | DB type definitions (auto-generated) |

---

## Summary Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                        BROWSER                                │
│                                                               │
│  ┌─────────┐  ┌──────────┐  ┌─────────┐  ┌──────────────┐   │
│  │  Home   │  │  Learn   │  │  Games  │  │  Dashboard   │   │
│  │         │  │ Wikipedia│  │ Phishing│  │  NVD API     │   │
│  │ Matrix  │  │  API ←───┤  │ Password│  │  Live Feed   │   │
│  │ Canvas  │  │ 17 Topics│  │ Social  │  │  Charts      │   │
│  └─────────┘  └──────────┘  │ Trivia  │  └──────────────┘   │
│                              │ Network │                      │
│  ┌──────────────────────────┐│         │                      │
│  │    AuthContext           ││  Score  │                      │
│  │    ProgressContext ──────┤│   ↓     │                      │
│  │    localStorage          │└─────────┘                      │
│  └──────────┬───────────────┘                                 │
│             │ supabase-js SDK (HTTPS)                         │
└─────────────┼────────────────────────────────────────────────┘
              │
              ▼
┌──────────────────────────────────────────┐
│         LOVABLE CLOUD (Supabase)          │
│                                           │
│  ┌─────────────┐  ┌──────────────────┐   │
│  │    Auth      │  │   PostgreSQL DB  │   │
│  │ Email+Pass   │  │                  │   │
│  │ Google OAuth │  │  profiles        │   │
│  │ JWT Sessions │  │  leaderboard     │   │
│  └─────────────┘  │  (RLS enforced)  │   │
│                    └──────────────────┘   │
└──────────────────────────────────────────┘
```

---

*Generated for CyberArena v1.0 — April 2026*
