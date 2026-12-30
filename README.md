# Cricket Diary

Every match you watch. Rated. Remembered. Letterboxd-style diary for global cricket fans: log/rate watched matches, player of my match, lists, grounds passport, streaks/badges, season Wrapped. Live validation: https://cricketdiary.vercel.app

## Stack decision

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 15 App Router + TypeScript | Ahadul's stack (React/Next/TS), SSR/SEO for match pages, one codebase landing + app |
| Styling | Tailwind CSS 4 | Fast iteration, no design-system overhead solo |
| DB/Auth/Storage | Supabase (Postgres + Auth + RLS) | Free tier, auth+DB+row security in one, Postgres fits relational ratings/lists, scales globally; beats Prisma+Neon+separate auth for solo speed. Mongo rejected: ratings/lists/aggregates are relational |
| Hosting | Vercel | Free, global edge, Next.js native |
| Waitlist | FormSubmit fallback until Supabase env set | Zero-cost validation now, schema ready in `supabase/schema.sql` |

No separate Express server initially: Next.js route handlers/server actions cover API needs; add Express only if a standalone API is proven necessary.

## Data model
`profiles, matches, grounds, ratings (unique user+match), lists, list_items, badges, user_badges, streaks, waitlist` — see `supabase/schema.sql`. Match facts only; no logos/photos/betting; unofficial disclaimer.

## Run
```bash
npm install
cp .env.example .env.local  # add Supabase URL + anon key
npm run dev
```

## Roadmap MVP
1. Validation: waitlist + rating cards on big-match days; pass ≥8% signup, kill <3%.
2. Auth (Supabase) + profiles + manual match catalogue (20-40 big matches/month).
3. Log/rate + player of my match + share card image generation.
4. Community average, friends compare, streaks/badges.
5. Lists, grounds passport, season Wrapped, premium tier test.
