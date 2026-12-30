# Cricket Diary — Deep Research: Live Data, Images, Product Plan
Date: 2026-12-30. Status: RESEARCH ONLY. No major build until provider decision.
Rule: every claim below is sourced or labelled UNVERIFIED. Current site fixtures/squads were manually curated in prior quick builds and must be re-verified against a provider before marketing claims.

## Executive recommendation
1. **Do not build on ESPN/Cricbuzz unofficial feeds for a public/commercial product.** They work technically (tested), but no licence, terms prohibit automated access/redistribution, can break/block.
2. **Validation path:** CricketData.org paid S plan $5.99/mo (2,000 hits/day) IF commercial terms confirmed in writing for our use + coverage test for BBL/WPL/SA20/internationals. Free tier is personal/non-commercial only, 100/day, minutes behind.
3. **Real product path:** Sportmonks World €75/mo if internationals + leagues both needed (Major €29 = 20+ franchise leagues incl BBL, but Test/ODI added only on World). 14-day trial to verify exact WPL/SA20/BBL/international coverage, squads, player image fields/rights, latency during a live match.
4. **Images:** Wikimedia Commons licensed photos only (runtime hotlink, credit+licence shown, initials fallback). TheSportsDB free artwork is NOT cleared for public/commercial use; unknown-licence artwork must not be used publicly per its terms. Google Images scraping: never.
5. Entity Sport ($150/mo+) only if fantasy points/commentary become core. RapidAPI Cricbuzz wrappers: unofficial scrapers, reject.

## Provider comparison (verified 2026-12-30)
| Provider | Cost | Live | Coverage evidence | Terms/legal | Images | Verdict |
|---|---|---|---|---|---|---|
| CricketData.org | Free 100/day; $5.99 2,000/day; $12.99 10,000/day | Few min behind; registered key lag ~30s per terms | Fixtures/scores/series/players claimed; BBL/WPL/SA20 exact coverage UNVERIFIED without key test | Free = personal/non-commercial; commercial needs purchased credits (official terms) | FanArt flags mentioned; player photo rights UNVERIFIED | Cheapest validation, test first |
| Sportmonks | Major €29, World €75, Enterprise €129+; 14-day trial | Ball-by-ball + live every plan, 2,000 calls/hr/endpoint | Major: IPL/BBL/PSL/T20 Blast + ICC T20 WCs (official). World adds Test/ODI/ICC WC. WPL/SA20 exact plan UNVERIFIED — check coverage list/trial | Commercial self-serve, month-to-month, VAT extra. Image rights UNVERIFIED | Player profiles claimed; photo licence UNVERIFIED | Best real-product candidate |
| TheSportsDB | Free key 123, 30/min; Premium $9, Business $20 (secondary sources) | Livescore premium (secondary) | Player/team artwork database | Free = dev/testing; published/commercial needs paid; unknown-CC artwork must not be used publicly; paid does not clear third-party rights (official terms) | Thumbs exist (tested Pat Cummins) but CC field absent in free response | Reject for public images unless paid + per-image licence verified |
| Entity Sport | $150/$250/$450 mo | Ball-by-ball, fantasy, commentary tiers | Starter internationals, Pro adds domestic T20/T10 | Paid, per sport/domain licensing to confirm | UNVERIFIED | Too expensive now |
| RapidAPI Cricbuzz | Varies | Mirrors Cricbuzz | Broad because scraped | Unofficial, no Cricbuzz affiliation/SLA, redistribution prohibited | Scraped, reject | Reject |
| ESPN site API | Free, no key | Tested live today | BBL, NZ tour AUS, SA-W v IND-W etc returned | Undocumented/unlicensed; Disney terms forbid automated access without permission (secondary + project docs) | ESPN images not licensed | Research/prototype only, never production |
| Wikimedia Commons | Free | N/A | Many star players; lesser-known thin | Per-file CC/PD licence, attribution required, share-alike conditions | Tested: Cummins/Head/Smith/Rabada/Root/Brook/Ravindra licensed; Kohli no free image found -> fallback | Use with credit |

## Actual API tests performed
- TheSportsDB free `searchplayers.php?p=Pat Cummins`: 200, thumb+cutout URLs returned, team shown Kolkata Knight Riders (stale/contextual), no Creative Commons field in response -> cannot legally publish that image from this evidence.
- ESPN `scorepanel`: 200, returned 2026-12-30 BBL Perth Scorchers v Sydney Thunder Result, Australia v New Zealand Result, South Africa Women v India Women Scheduled, plus live domestic matches. Technically excellent, legally unusable for commercial product.
- CricketData no-key call: connection failed in this environment; no key available, coverage/latency UNVERIFIED. Needs free key signup by owner, then test script.
- Wikimedia resolver: licensed images + credit/license verified for 7 named players; Kohli null (correct legal fallback).

## Product plan (PM / designer / dev / marketer / user)
**Problem:** Fans watch daily league/international cricket, argue about match quality and player of match, then forget. Existing score apps own live scores; nobody owns fan memory/taste identity.
**Wedge:** Not another live-score clone. Live score is table stakes/context; diary + rating + player pick + share card + community average + Wrapped is the moat (user-generated taste graph).
**MVP scope (after provider trial):**
- Today/live/upcoming from provider API, server-polled 60s, cached in Supabase, source+delay labelled honestly.
- Match page: score/status, squads/playing XI from provider, licensed player photos (Wikimedia) or initials.
- Rating flow with live poster-card preview updating as stars/player/review change; share/download PNG with photo credit.
- Auth (magic link; Google only if provider enabled), profile photo upload (Supabase Storage) + provider avatar, diary, streaks/badges, taste identity.
- Community average + fans' player from real ratings only. No fake numbers.
**NOT build:** ball-by-ball commentary clone, fantasy points, betting/odds, news, chat, native app, scraping, storing copyrighted images.
**Architecture:** Next.js+TS+Tailwind mobile-first; server route/cron polls provider (key server-only), normalizes to Supabase matches/players; client reads cache (provider quota independent of user count); image resolver server-cached 7d; RLS; analytics events rate/share/signup; tests for API mapping, rating flow, overflow 320/360/1280.
**Marketing:** Daily match-end rating card posts (mod permission), community average reveal next day, Wrapped season moment. Metrics: signup rate, ratings/user/week, share rate, D7 return on match days. Kill/pass criteria before paid data renewal.
**Risks:** provider coverage gaps (WPL/SA20), image coverage thin for domestic players, live latency expectations, AdSense RPM low in subcontinent, community cold start.

## Decision needed from owner
A) Sign up CricketData free key + Sportmonks 14-day trial (owner accounts/payment), share keys via secure env only, then 1 live-match test each: coverage, latency, squad/XI, image fields, terms in writing.
B) Budget choice: $5.99 validation vs €29/€75 real product.
Until then: no hallucinated fixtures/squads/images, no marketing claim of live scores.

## Sources
- Sportmonks pricing/coverage: https://www.sportmonks.com/cricket-api/plans-pricing/ ; https://www.sportmonks.com/cricket-api/coverage/
- CricketData terms: https://cricketdata.org/terms-of-use/
- TheSportsDB terms: https://www.thesportsdb.com/docs_terms_of_use.php
- ESPN unofficial risk: https://sportsjournalism.org/en-us/best-sports-api-providers/espn-api-alternatives/
- RapidAPI Cricbuzz unofficial: https://sportdex.net/providers/cricbuzz-cricket/
- Entity pricing secondary: https://tekenza.com/blog/best-cricket-apis-for-live-scores/
- Wikimedia per-file pages linked in app beside each photo.
