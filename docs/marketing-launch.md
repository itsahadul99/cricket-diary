# Cricket Diary — Marketing Launch Pack

Real product link: https://cricketdiary.vercel.app/app · Matches: https://cricketdiary.vercel.app/matches
Rule: no spam, no fake numbers, no logos/photos/betting. Ask moderators first in communities. Post your own rating card, invite argument — that is the loop.

## 1 Jan BBL double-header (first push)
- Renegades v Sixers, MCG, 05:00 UTC — https://cricketdiary.vercel.app/matches/melbourne-renegades-vs-sydney-sixers-2027-01-01
- Heat v Hurricanes, Gabba, 08:15 UTC — https://cricketdiary.vercel.app/matches/brisbane-heat-vs-hobart-hurricanes-2027-01-01

Post (X/Facebook, attach your downloaded rating card):
> New year, first diary entry. Renegades v Sixers gets ★★★★☆ from me — thriller or bore? Rate yours and argue: cricketdiary.vercel.app
> Letterboxd for cricket fans. Every match you watch. Rated. Remembered.

Post (Reddit, mod permission first):
> I built a free diary for cricket fans — log matches you watch, rate them, pick your player of the match, share a rating card. BBL double-header today is my first test. Honest feedback welcome: what would make you log every match? cricketdiary.vercel.app/app
> Unofficial, no betting/logos. Demo community averages are labelled until real ratings replace them.

## Rating card templates
In-app: pick match → stars → player of my match → Share rating card (1080×1350 PNG, Web Share or download). Variants to rotate: (1) My rating vs Everyone, (2) Player of my match, (3) Streak/Wrapped, (4) Harshest rating of the week.

## Calendar hooks (next 14 days)
31 Dec Strikers v Stars (NYE) · 1 Jan BBL double · 3 Jan IND v ZIM + SA v ENG Test · 4 Jan AUS v NZ SCG + Melbourne derby · 9 Jan IND v ZIM Mumbai · 10/13 Jan SA v ENG ODI. One post per big match, card attached, question in caption.

## Metrics (validation)
Visitors, /app opens, ratings saved (local until Supabase), share-card downloads/shares, waitlist signups, geography (diaspora share), return next match day. Pass: ≥8% visitor→signup/rating intent + shares happening. Kill/pivot: <3% after 3,000 targeted visitors.

## Supabase switch-on
Project connected 2026-12-30: URL + publishable key are in Vercel env (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`). Never commit service-role/DB password.
Remaining exact steps for Ahadul (browser login was pending):
1. Supabase dashboard → project `cexnuziabquxthlvqfjd` → SQL Editor → paste all of `supabase/schema.sql` → Run. (Tables verified missing via REST 2026-12-30: ratings/profiles/waitlist/matches 404.)
2. Supabase Auth → URL Configuration: Site URL `https://cricketdiary.vercel.app`, Redirect URL `https://cricketdiary.vercel.app/app`.
Then magic-link sign-in + rating sync + real community average activate automatically; until then app saves locally and labels demo community averages.

## Real-product launch (30 Dec 2026)
- Today: AUS v NZ 3rd Test Day 5 (MCG) + Perth Scorchers v Sydney Thunder (BBL). Post rating cards after play, ask "your player of the match?" with squad selector link.
- Daily loop: morning fixture post, match-end rating card, next-day community average + fans' player reveal.
- Communities: mod permission first, no spam, unofficial disclaimer, no logos/photos/betting.
- Metrics: visitors, account creation rate, ratings per match, share-card downloads/shares, D7 return on next match day. Kill/pass criteria unchanged.
