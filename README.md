# VR Digital Calling
**AI Voice Agents for Businesses in Qatar**

Automate customer calls in Arabic & English with intelligent AI phone agents.

---

## Quick Start

```bash
npm install
cp .env.local.example .env.local   # fill in your keys
npm run dev
# → http://localhost:3000
```

---

## Environment Variables

```env
# App
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app

# Telnyx (telnyx.com)
TELNYX_API_KEY=KEY016xxxxxxxx
TELNYX_APP_ID=your_texml_app_id
TELNYX_PHONE_NUMBER=+1xxxxxxxxxx
NEXT_PUBLIC_DEMO_PHONE=+1xxxxxxxxxx

# OpenAI (platform.openai.com)
OPENAI_API_KEY=sk-xxxxxxxx

# Supabase (supabase.com)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

---

## Deploy to Vercel

```bash
npm install -g vercel
vercel --prod
```

---

## Supabase Setup

Run `supabase-schema.sql` in Supabase SQL Editor before first use.

---

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/pricing` | Pricing in QAR |
| `/demo` | Live demo + simulator |
| `/auth/login` | Sign in |
| `/auth/register` | Sign up |
| `/dashboard` | Overview |
| `/dashboard/setup` | AI agent setup |
| `/dashboard/demo` | Demo line manager |
| `/dashboard/agents` | Manage AI agents |
| `/dashboard/call-logs` | Call recordings |
| `/dashboard/analytics` | Charts & stats |
| `/dashboard/knowledge` | Upload docs & FAQs |
| `/dashboard/numbers` | Phone numbers |
| `/dashboard/billing` | Subscription |
| `/dashboard/settings` | Account settings |

---

## Stack

Next.js 15 · TypeScript · Tailwind CSS · Supabase · Telnyx · OpenAI Realtime · Framer Motion · Recharts

---

Made in Qatar 🇶🇦 · © 2025 VR Digital Calling
