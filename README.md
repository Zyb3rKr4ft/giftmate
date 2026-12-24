# GiftMate - Secret Santa/Gift Exchange Platform

## Tagline: "Find your GiftMate. Gift someone. Feel loved."

## Live Demo
- **Domain:** https://giftmate.myng.net
- **Preview:** https://giftmate.vercel.app

## Overview
GiftMate is a Secret Santa/Gift Exchange platform built with Next.js 14, Supabase, and modern web technologies. Users can create events, get paired with gift recipients, and chat secretly until the exchange date.

## Tech Stack
- **Frontend:** Next.js 14 App Router + TypeScript + Tailwind CSS + shadcn/ui + Framer Motion
- **Backend:** Supabase (Auth, Database, Edge Functions)
- **Hosting:** Vercel (custom domain: giftmate.myng.net)
- **PWA:** Capacitor ready for future APK/iOS

## Features

### 1. Auth + Profile
- **Signup:** Full name, username (unique), avatar, city, WhatsApp (optional), wishlist (3 items with link + price), likes, dislikes
- **Login:** Email/password + Google OAuth
- **Profile page:** Edit wishlist anytime

### 2. Events
- **Create Event (multi-step form):**
  - Title, Description, Cover (upload or 6 festive templates)
  - Slug, Invite Code
  - Budget Min/Max, Join Deadline, Exchange Date
  - Pairing Mode: Secret (anonymous until exchange) OR Open
  - Join Mode: Auto-join OR Admin approval
  - Max Participants (min 4), Allow Wishlist Yes/No
- **Public Event Page:** Cover, host, participants count, countdown timer, budget, rules, Join button
- **Join:** Logged in users auto-join; redirect to signup if not logged in

### 3. Pairing Engine (Server-Side Only)
- **Only HOST** can click "Shuffle & Pair Now" after deadline
- **Confirmation modal:** "Are you sure? This cannot be undone."
- **Fisher-Yates shuffle** server-side, no one can cheat
- **Pairing logic:**
  - A <-> B pairing
  - If odd number: ONE group of 3, never leave 1 person alone
  - No self-pairing
  - Avoid repeat pairing from last event (optional)
  - Avoid same family_group (optional toggle)
- **Saves to pairs table**, sets event status: pending -> paired

### 4. Chat + Inbox
- **Auto-create private chat room** per pair
- **Text Realtime**, Photo sharing, "I bought your gift" button, "I received my gift" button → confetti + complete
- **Secret Mode:** Chat shows as "Your GiftMate 🎅" until exchange date, then auto-reveal real names
- **Open Mode:** Real names immediately
- **Inbox:** My events, my pairings, my chats

### 5. Host Dashboard
- **/event/[slug]/admin:** Total joined, Pending, Paired, Gifts Sent/Received
- **Approve/Remove participant**, Send reminder to all, Export CSV (host only)
- **Unpair one person** if they drop out, then re-pair leftover

## Supabase Schema

### Tables
- **profiles:** id, username (unique), full_name, avatar_url, whatsapp, city, wishlist_text (jsonb), likes, dislikes
- **events:** id, host_id, slug (unique), title, description, cover_url, budget_min, budget_max, join_deadline, exchange_date, pairing_mode, join_mode, max_participants, status, invite_code
- **event_participants:** id, event_id, user_id, status (pending/approved/removed), wishlist jsonb, UNIQUE(event_id, user_id)
- **pairs:** id, event_id, user1_id, user2_id, pair_group
- **pair_chats:** id, pair_id, event_id
- **pair_messages:** id, pair_id, sender_id, content_text, image_url, is_system, created_at
- **notifications:** id, user_id, event_id, title, message, type, is_read
- **gift_status:** id, pair_id, user_id, status (not_bought/bought/sent/received)

### RLS Policies
- Anyone can view public events
- Only participant can view their own pairing
- Only paired users can read their pair chat
- Only host can update event, approve, trigger pairing

## Environment Variables

Create `.env.local` in the repository root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

The Supabase URL and anon key are used by the browser client at runtime; the app can be built without contacting Supabase. Set the first two variables in Vercel for the deployed app. `NEXT_PUBLIC_APP_URL` is optional and defaults to the current origin for OAuth redirects.

`SUPABASE_SERVICE_ROLE_KEY` is not used by the Next.js app. Configure it only as a Supabase Edge Function secret; never add it to a `NEXT_PUBLIC_` variable or expose it to browser code.

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Authenticate the Supabase CLI and link a staging project
npx supabase login
npx supabase link --project-ref YOUR_STAGING_PROJECT_REF

# 3. Apply the versioned schema and RLS policies to staging after reviewing them
npx supabase db push

# 4. Deploy the pairing Edge Function to staging
npx supabase functions deploy pair-users

# 5. Start development server
npm run dev

# 6. Open http://127.0.0.1:3000
```

The CLI can also run a full local Supabase stack with `npx supabase start`; this requires Docker and several gigabytes of free disk space. The RLS policy SQL is tracked in migrations for automatic setup; `supabase/policies/` retains readable policy source files.

Do not link production or run `db push` against production until the migration plan has been reviewed and the changes are applied successfully to a staging project. Never share a Supabase access token or service-role key in chat or commit it to the repository.

## Deploy to Vercel

```bash
# 1. Connect your GitHub repo to Vercel
# 2. Add environment variables in Vercel dashboard
# 3. Deploy

# Domain: giftmate.myng.net (already connected)
```

## How to Test Pairing

1. **Create an event** as host
2. **Join the event** with 3+ participants (create multiple accounts or use incognito)
3. **Wait until the join deadline** passes
4. **Host clicks "Shuffle & Pair Now"** in the admin dashboard
5. **Verify:**
   - Pairs are created in the database
   - No one is paired with themselves
   - If odd number, one group of 3 exists
   - Notifications sent to all participants
   - Pair chats auto-created
   - Secret mode: names hidden until exchange date

## Brand Colors
- **Background:** #FFF5F7 (light) + #0B0B14 (dark)
- **Primary:** #FF2D55 (Christmas red)
- **Secondary:** #16A34A (Christmas green)
- **Accent:** #FFB800 (gold)

## Font
- **Headings:** Poppins
- **Body:** Inter

## Logo
- Lowercase "giftmate" + two gift boxes with heart in middle
- Favicon and og-image should be placed in `public/` folder

## PWA Ready
- The app is set up for Progressive Web App functionality
- Capacitor configuration ready for APK/iOS deployment

## License
MIT