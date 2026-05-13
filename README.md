# GymPro — Gym Management Web App

A full-stack gym management application built with **Next.js 15 (App Router)**, **Tailwind CSS**, and **Supabase** (auth, database, RLS). Designed for a single gym supervisor to manage members, track payments, and log daily attendance.

---

## Features

- **Secure Auth** — Single admin login via Supabase email/password. All routes protected via middleware.
- **Member Management** — Add, edit, delete members. View full profiles with payment and attendance history.
- **Dashboard** — Live stats: total members, paid/owing counts, total revenue, today's attendance.
- **Payments** — Log payments per member (cash or mobile money). Track history per member.
- **Attendance** — Daily check-in tracking with timestamps. Prevents duplicate check-ins.
- **Responsive UI** — Works on mobile and desktop. Collapsible sidebar on small screens.

---

## Tech Stack

| Layer       | Technology                     |
|-------------|-------------------------------|
| Frontend    | Next.js 15, React 19, TypeScript |
| Styling     | Tailwind CSS 3, Lucide React icons |
| Backend     | Supabase (PostgreSQL + Auth)   |
| Auth        | Supabase Auth (email/password) |
| Data Access | `@supabase/ssr` (browser + server clients) |

---

## Local Setup

### 1. Clone and install

```bash
cd gyGym
npm install
```

### 2. Create a Supabase project

1. Go to [https://supabase.com](https://supabase.com) and create a new project.
2. Once created, go to **Settings → API** and copy:
   - **Project URL** (e.g. `https://abc123.supabase.co`)
   - **anon / public** key

### 3. Set up environment variables

```bash
cp .env.local.example .env.local
```

Open `.env.local` and fill in your values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

> ⚠️ Never commit `.env.local` — it's already in `.gitignore`.

### 4. Run the database schema

1. Go to **Supabase Dashboard → SQL Editor**
2. Open the file `database-schema.sql` from this project
3. Paste the entire contents into the SQL editor and click **Run**

This creates the `members`, `payments`, and `attendance` tables with Row Level Security enabled.

### 5. Create your admin account

1. In the Supabase dashboard, go to **Authentication → Users**
2. Click **Add user → Create new user**
3. Enter your email and a strong password
4. Click **Create user**

> This is the account you'll use to log into the app. There is no public sign-up.

### 6. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and log in with the credentials you created.

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root HTML layout
│   ├── page.tsx                # Redirects to /dashboard
│   ├── globals.css             # Tailwind directives + global styles
│   ├── login/page.tsx          # Login page (public)
│   ├── api/auth/callback/      # Supabase OAuth callback handler
│   └── (dashboard)/            # Route group — all require auth
│       ├── layout.tsx          # Injects sidebar layout
│       ├── dashboard/          # Dashboard stats page
│       ├── members/            # Member list, add, edit, profile pages
│       ├── attendance/         # Daily attendance page
│       └── payments/           # Payment log page
├── components/
│   ├── layout/                 # Sidebar + AppLayout
│   ├── dashboard/              # StatsCard component
│   ├── members/                # MemberTable, MemberForm
│   ├── attendance/             # AttendanceManager
│   ├── payments/               # PaymentTable, AddPaymentModal
│   └── ui/                     # Badge, LoadingSpinner
├── lib/
│   ├── supabase/client.ts      # Browser Supabase client
│   ├── supabase/server.ts      # Server Supabase client
│   └── utils.ts                # Helpers (formatDate, formatCurrency, etc.)
├── middleware.ts                # Auth protection for all routes
└── types/index.ts              # TypeScript types
```

---

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon (public) key |

> The anon key is safe to expose on the client — Row Level Security ensures only the logged-in admin can access data.
> The **service role key** is never used or needed in this app.

---

## Membership Expiry Logic

| Type | Duration |
|---|---|
| Monthly | 30 days from start date |
| Quarterly | 90 days from start date |
| Yearly | 365 days from start date |

Members with an expired membership are flagged with an **Expired** badge in the member table and profile page.

---

## Building for Production

```bash
npm run build
npm start
```

Or deploy to [Vercel](https://vercel.com) — just connect the repo and add the two environment variables in the Vercel project settings.
