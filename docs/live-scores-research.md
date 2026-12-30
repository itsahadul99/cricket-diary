# Cricket Diary — Live Leagues, Live Scores & Supabase Readiness
Researched 2026-12-30. Prices/dates checked against sources below; verify again before paying.

## Ekhon kon league choltece (30 Dec 2026)
Running now:
- **BBL 2026-27** — 12 Dec 2026–26 Jan 2027, 44 matches (Australia)
- **Super Smash (NZ, men+women)** — 27 Dec 2026–30 Jan 2027
- **NZ tour of Australia** — 9 Dec–7/8 Jan (Tests)
- **England tour of South Africa** — 17 Dec–15 Jan (Tests/ODIs)
- **Vijay Hazare Trophy** — 14 Dec–8 Jan (India List A)

Finished recently: ILT20 Season 5 (21 Nov–20 Dec), Sri Lanka tour of India (13–27 Dec).
Coming January: Zimbabwe tour of India 3–9 Jan, Afghanistan Premier League 7–23 Jan, **WPL 14 Jan–7 Feb**, **SA20 17 Jan–21 Feb**, Border-Gavaskar (AUS tour of India) 21 Jan–3 Mar, U19 Women's T20 WC 21 Jan–6 Feb.
**BPL:** not confirmed / on hold in schedules checked — do not promise BPL fixtures until BCB confirms.

Sources: https://m.cricbuzz.com/cricket-schedule/series · https://cricketschedule.com/t20-cricket-schedule/ · https://webcric24.com/blog/cricket-schedule-december-2026-january-2027

## Live score add kora possible? Hae.
Diary-r jonno full ball-by-ball lagbe na. MVP: fixture auto-sync, match status (upcoming/live/result), score summary (runs/wickets/overs, result text), last-updated time. Rating flow unchanged.

### Provider comparison
| Provider | Free | Paid | Live quality | Verdict |
|---|---|---|---|---|
| CricketData.org (CricAPI) | 100 hits/day, non-commercial | $5.99/mo 2,000 hits/day | Near-live, vendor says few minutes behind; reliability complaints | Prototype/validation only. Free plan commercial use na. |
| Sportmonks | 14-day trial | €29/mo Major 20+ leagues (BBL/IPL/PSL/T20 Blast), €75 World 60+ incl Tests/ODI/WC, 2,000 calls/hr/endpoint | Ball-by-ball + live every plan | **Recommended when revenue/traction.** Best legal value. |
| Entity Sport | Dev token sample | $150/mo Starter international only, $250 Pro domestic leagues | Deep/fantasy | Too expensive now. |

Sources: https://www.sportmonks.com/cricket-api/plans-pricing/ · https://tekenza.com/blog/best-cricket-apis-for-live-scores/ · https://sportdex.net/sports/cricket/

### Scraping warning
Cricbuzz/ESPNcricinfo scrape kora jabe na product e: terms violation, block risk, legal/reputation risk, fragile. Unofficial GitHub scrapers same problem. Use licensed API or manual curated fixtures.

### Display rights
Score facts (team names text, runs/wickets/overs, result) display generally fine with licensed feed. No league/team logos, player photos, broadcast screenshots, copied commentary text. Keep "Unofficial fan diary" disclaimer. Betting/odds na.

## Architecture (Next.js)
- Server-only API key: `CRICKET_API_KEY` in Vercel env, never `NEXT_PUBLIC_`, never client.
- Route handler / cron sync: fixtures daily, live matches poll 60–120s server-side only; cache in Supabase `matches` table + Next cache. Users never hit provider directly — 1 poll serves all visitors, rate limit safe.
- Match fields add: `provider_id`, `status` (upcoming/live/completed/abandoned), `score_a`, `score_b`, `result_text`, `last_synced_at`.
- UI: Live badge + score on match card, auto-refresh client 60s from own API, "Updated Xm ago", stale fallback if provider down.
- Maths: 1 live match, 90s poll, 4h = 160 calls. CricketData free 100/day te 1 match o full hobe na; $5.99 2,000/day te ~10 match-day ok with cache. Sportmonks 2,000/hr/endpoint plenty.

## Recommendation
1. Ekhon (validation): manual curated fixtures (already live) + CricketData free diye prototype test, public commercial claim na.
2. Traction ashle: Sportmonks Major €29/mo (BBL/SA20/WPL type leagues check coverage list before buy; internationals lagle World €75).
3. Entity Sport na, scraping kokhono na.

## Supabase setup readiness
Code/schema ready: `supabase/schema.sql` (profiles, matches, ratings, lists, badges, streaks, waitlist, RLS policies).
Steps:
1. supabase.com → New project `cricket-diary` free.
2. SQL Editor → run schema.sql.
3. Settings → API: Project URL + **anon public key** — anon key public-safe, RLS protects data. Env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel.
4. **Service-role key kokhono chat/client/GitHub e na** — server env only if ever needed, ekhon lagbe na.
5. Auth → URL config: Site URL https://cricketdiary.vercel.app, redirect /app. Magic-link email auth.
6. Redeploy → rating sync + real community average.
Key chat e pathano lagbe na: Vercel env e nije bosau, ba secure card diye dau. Anon key leak hoileo RLS thakle data safe, tobuo env ei rakha best.
