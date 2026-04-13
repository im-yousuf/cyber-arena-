# CyberArena — Interactive Cybersecurity Training Platform

> **DEFEND. DETECT. DOMINATE.**
> Learn cybersecurity through interactive games, real-world simulations, and guided lessons.

---

## 🌐 Live App

- **Preview**: [https://cyber-arena1.lovable.app](https://cyber-arena1.lovable.app)

---

## 📖 Table of Contents

1. [Overview](#overview)
2. [Getting Started](#getting-started)
3. [Authentication](#authentication)
4. [Pages & Features](#pages--features)
5. [Games — How to Play](#games--how-to-play)
6. [Learning Modules](#learning-modules)
7. [Threat Dashboard](#threat-dashboard)
8. [Leaderboard](#leaderboard)
9. [Profile & Progress](#profile--progress)
10. [Tech Stack](#tech-stack)

---

## Overview

**CyberArena** is a gamified cybersecurity education platform. It combines interactive lessons, hands-on security games, real-time threat intelligence, and a global leaderboard — all designed to teach defensive cybersecurity skills in a fun, engaging way.

⚠️ *This platform is for cybersecurity awareness and defensive education only. It does not promote illegal hacking.*

---

## Getting Started

### Online
Visit the live app at [cyber-arena1.lovable.app](https://cyber-arena1.lovable.app) — no installation needed.

### Local Development
```sh
# Clone the repository
git clone <YOUR_GIT_URL>
cd <YOUR_PROJECT_NAME>

# Install dependencies
npm install

# Start the dev server
npm run dev
```

Requirements: Node.js 18+ and npm.

---

## Authentication

CyberArena requires an account to save progress and appear on the leaderboard.

### Sign Up / Sign In
1. Click **Sign In** in the top-right corner of the navbar (or navigate to `/auth`).
2. Toggle between **Sign In** and **Create Account** modes.
3. Fill in your **username**, **email**, and **password**, then submit.
4. You'll be logged in immediately and redirected to the home page.

### Sign In with Google
- Click the **SIGN IN WITH GOOGLE** button on the auth page for one-click login via your Google account.

### Sign Out
- Click the **logout icon** (🚪) in the navbar when logged in.

---

## Pages & Features

| Page | Route | Description |
|------|-------|-------------|
| **Home** | `/` | Landing page with animated cyber grid, hero section, and feature overview |
| **Learn** | `/learn` | 16+ interactive learning modules across 4 categories |
| **Games** | `/games` | 5 cybersecurity games with scoring |
| **Threat Dashboard** | `/dashboard` | Real-time global cyber threat data and visualizations |
| **Leaderboard** | `/leaderboard` | Global rankings by game or overall score |
| **Profile** | `/profile` | Your stats, badges, completed modules, and game history |
| **Auth** | `/auth` | Sign up / sign in page |

---

## Games — How to Play

Navigate to **Games** from the navbar or home page. Select any game card to begin.

### 🎣 1. Phishing Detector
**Goal:** Identify whether each email is a phishing attempt or legitimate.

- You'll be shown **7 randomized emails** with sender, subject, and body.
- Read each email carefully and click either **🚨 PHISHING** or **✅ LEGITIMATE**.
- After answering, you'll see if you were correct — plus clues for phishing emails.
- Score is calculated as a percentage (e.g., 5/7 correct = 71%).
- **Badge unlock:** Score 80%+ to earn the **Phishing Hunter** badge.
- Click **PLAY AGAIN** for a fresh set of emails each time.

### 🔑 2. Password Builder
**Goal:** Create the strongest password possible.

- Type a password in the input field.
- The strength meter evaluates your password on **6 criteria**:
  - 8+ characters, uppercase, lowercase, number, special character, 12+ characters
- Watch the strength bar fill up: **Weak → Medium → Strong → Excellent**.
- The **entropy** (in bits) is calculated in real-time.
- Click **SAVE SCORE** to record your strength percentage.
- **Badge unlock:** Achieve 100% strength for the **Password Master** badge.

### 🧠 3. Social Engineering
**Goal:** Navigate social engineering scenarios with the safest response.

- You'll face **5 randomized scenarios** (e.g., someone calling pretending to be IT support).
- Each scenario presents **multiple response options** with different risk levels.
- Choose the response you think is safest.
- After selecting, you'll see feedback and the risk level of your choice (green = safe, orange = risky, red = dangerous).
- Final score: `100 - average risk` across all scenarios.
- **Badge unlock:** Score 80%+ to earn the **Social Engineer** badge.

### ⚡ 4. Cyber Trivia
**Goal:** Answer cybersecurity trivia questions correctly.

- **10 questions** are fetched from an external API — different every time!
- Select the correct answer for each multiple-choice question.
- Correct answers highlight in green; wrong ones in red.
- Final score is shown as a fraction and percentage.
- Click **NEW QUESTIONS** to get a fresh batch.

### 🛡 5. Network Defense Simulator
**Goal:** Defend your network against incoming cyber attacks in real-time.

- You have **60 seconds** on the clock.
- Attacks appear one at a time (DDoS, SQL Injection, Ransomware, Man-in-the-Middle, etc.).
- For each attack, choose the **correct defensive action** from 4 options.
- **Scoring:**
  - Correct answer = **10 points + time bonus** (faster = more points)
  - Wrong answer = **0 points**, and you see the correct defense.
- After 60 seconds (or all attacks answered), your total score is saved.
- Click **PLAY AGAIN** to face a new randomized set of attacks.

### Scoring & Leaderboard
- All game scores are **automatically saved** to your profile and the global leaderboard when you're logged in.
- Visit the **Leaderboard** page to see rankings by game or overall.

---

## Learning Modules

Navigate to **Learn** from the navbar. Modules are organized into **4 categories**:

| Category | Topics |
|----------|--------|
| 🔴 **Threats** | Phishing, Ransomware, DDoS, Social Engineering, and more |
| 🟢 **Defense** | Firewalls, Encryption, MFA, Incident Response |
| 🟡 **Techniques** | SQL Injection, XSS, Password Cracking, MITM Attacks |
| 🔵 **Fundamentals** | CIA Triad, Network Security, Risk Management |

### How to use a module:
1. Click a **category tab** to filter topics.
2. Click any **topic card** to expand it.
3. Read the **Wikipedia-sourced summary** (fetched live) and **prevention/defense tips**.
4. Complete the **Knowledge Check quiz** at the bottom of each module.
5. Answer all questions and click **SUBMIT ANSWERS**.
6. Scoring a perfect quiz marks the module as **✅ Completed** and may unlock badges.

---

## Threat Dashboard

The **Threat Dashboard** (`/dashboard`) displays real-time cyber threat intelligence:
- Global threat level indicators
- Recent attack trends and statistics
- Visualized data using charts and graphs

Use it to stay informed about the current cybersecurity landscape.

---

## Leaderboard

The **Leaderboard** (`/leaderboard`) shows:
- **Global rankings** of all players sorted by score
- **Filter by game** — see top players for Phishing Detector, Network Defense, etc.
- Your rank and score highlighted if you're logged in

---

## Profile & Progress

The **Profile** page (`/profile`) shows:
- **Username** and account details
- **Total points** and **games played**
- **Earned badges** (Phishing Hunter, Password Master, Social Engineer)
- **Completed learning modules**
- **Game score history**

All progress is synced to the cloud when logged in — your data persists across sessions and devices.

---

## Tech Stack

| Technology | Purpose |
|------------|---------|
| **React 18** | UI framework |
| **TypeScript** | Type safety |
| **Vite** | Build tool & dev server |
| **Tailwind CSS** | Styling |
| **shadcn/ui** | UI component library |
| **Lovable Cloud** | Authentication, database, leaderboard persistence |
| **Recharts** | Data visualization |
| **React Router** | Client-side routing |
| **TanStack Query** | Server state management |
| **Wikipedia API** | Learning module content |
| **Open Trivia DB** | Trivia game questions |

---

## License

This project is for educational purposes. Built with [Lovable](https://lovable.dev).
#   c y b e r - a r e n a -  
 #   c y b e r - a r e n a -  
 