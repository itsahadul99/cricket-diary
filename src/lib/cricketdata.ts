import type { Match } from "./matches";

/**
 * CricketData (CricAPI) — server-side only. The key never reaches the browser.
 * Free tier: 100 hits/day, personal/non-commercial. Cache hard:
 *  - currentMatches: 30 min revalidate  => at most ~48 upstream hits/day
 *  - match_squad:   24 h  revalidate  => 1 hit per match per day
 * Paid tier later: lower CURRENT_TTL via env CRICKETDATA_CACHE_SECONDS.
 */
const BASE = "https://api.cricapi.com/v1";
const CURRENT_TTL = Number(process.env.CRICKETDATA_CACHE_SECONDS || 3600);

export type LiveStatus = "live-api" | "not-configured" | "api-error";
export type SquadPlayer = { name: string; role: string; country?: string; playerImg?: string };
export type SquadTeam = { team: string; shortname?: string; img?: string; players: SquadPlayer[] };

const key = () => process.env.CRICKETDATA_API_KEY?.trim() || "";

async function cricFetch(path: string, params: Record<string, string>, revalidate: number) {
  const k = key();
  if (!k) return null;
  const u = new URL(`${BASE}/${path}`);
  u.search = new URLSearchParams({ apikey: k, ...params }).toString();
  const r = await fetch(u, { next: { revalidate, tags: [`cricketdata-${path}`] } });
  if (!r.ok) throw new Error(`CricketData ${path} HTTP ${r.status}`);
  const j: any = await r.json();
  if (j?.status !== "success") throw new Error(`CricketData ${path}: ${j?.status || "unknown"}`);
  return j;
}

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
const short = (name = "", info?: any) =>
  (info?.shortname || name.split(/\s+/).map((w) => w[0]).join("")).toUpperCase().slice(0, 5);

export async function getLiveMatches(): Promise<{ status: LiveStatus; matches: Match[]; fetchedAt: string; hitsToday?: number; hitsLimit?: number }> {
  const fetchedAt = new Date().toISOString();
  if (!key()) return { status: "not-configured", matches: [], fetchedAt };
  try {
    // 3 pages x hourly cache = max ~72 hits/day, inside free 100/day.
    const pages = await Promise.all([0, 25, 50].map((o) => cricFetch("currentMatches", { offset: String(o) }, CURRENT_TTL).catch(() => null)));
    const j = pages.find(Boolean);
    const rows: any[] = pages.flatMap((pg) => (Array.isArray(pg?.data) ? pg.data : []));
    const matches: Match[] = rows
      .filter((m) => Array.isArray(m.teams) && m.teams.length >= 2)
      .map((m) => {
        const [teamA, teamB] = m.teams;
        const info = Array.isArray(m.teamInfo) ? m.teamInfo : [];
        const scoreLines: string[] = (Array.isArray(m.score) ? m.score : []).map(
          (s: any) => `${s.inning || ""}: ${s.r}/${s.w} (${s.o} ov)`.trim()
        );
        return {
          slug: `${slugify(`${teamA}-vs-${teamB}`)}-${String(m.date || "").slice(0, 10)}-${String(m.id).slice(0, 8)}`,
          apiId: String(m.id),
          teamA, teamB,
          shortA: short(teamA, info[0]), shortB: short(teamB, info[1]),
          teamAImg: info[0]?.img || undefined, teamBImg: info[1]?.img || undefined,
          competition: (() => { const parts = String(m.name || "").split(",").map((x: string) => x.trim()).filter(Boolean);
            const tail = parts.slice(1).join(" · ");
            return tail && !/^\d{4}(-\d{2})?$/.test(tail) ? tail : (parts[1] || "International / domestic cricket"); })(),
          leagueSlug: "live",
          format: String(m.matchType || "").toUpperCase() || "Match",
          ground: String(m.venue || "Venue TBA").split(",")[0].trim(),
          city: String(m.venue || "").split(",").slice(1).join(",").trim(),
          startsAt: m.dateTimeGMT ? `${m.dateTimeGMT}Z`.replace("ZZ", "Z") : new Date().toISOString(),
          status: m.matchEnded ? "Completed" : m.matchStarted ? "Live" : "Upcoming",
          statusText: String(m.status || ""),
          scoreLines,
          hasSquad: Boolean(m.hasSquad),
          source: "https://cricketdata.org",
          sourceLabel: "Live data: CricketData",
          demoAverage: 0, demoRatings: 0,
        } as Match;
      });
    const now = Date.now();
    const windowed = matches.filter((m) => { const t = new Date(m.startsAt).getTime();
      return t > now - 3 * 864e5 && t < now + 14 * 864e5; });
    const rank = (m: Match) => m.status === "Live" ? 0 : m.status === "Upcoming" ? 1 : 2;
    const big = /(big bash|premier league|sa20|international|tour of|world|ashes|super smash)/i;
    windowed.sort((a, b) => rank(a) - rank(b)
      || Number(big.test(b.competition + b.teamA + b.teamB)) - Number(big.test(a.competition + a.teamA + a.teamB))
      || Math.abs(new Date(a.startsAt).getTime() - now) - Math.abs(new Date(b.startsAt).getTime() - now));
    return { status: "live-api", matches: windowed.slice(0, 40), fetchedAt, hitsToday: j?.info?.hitsToday, hitsLimit: j?.info?.hitsLimit };
  } catch {
    return { status: "api-error", matches: [], fetchedAt };
  }
}

export async function getMatchSquad(apiId: string): Promise<{ status: LiveStatus; squads: SquadTeam[] }> {
  if (!key()) return { status: "not-configured", squads: [] };
  if (!/^[a-zA-Z0-9-]{4,64}$/.test(apiId)) return { status: "api-error", squads: [] };
  try {
    const j = await cricFetch("match_squad", { id: apiId }, 86400);
    const rows: any[] = Array.isArray(j?.data) ? j.data : [];
    return {
      status: "live-api",
      squads: rows.map((t) => ({
        team: String(t.teamName || "Team"),
        shortname: t.shortname || undefined,
        img: t.img || undefined,
        players: (Array.isArray(t.players) ? t.players : []).map((p: any) => ({
          name: String(p.name || ""),
          role: String(p.role || "Player"),
          country: p.country || undefined,
          // Third-party image URL, loaded at runtime, never stored in our repo/DB.
          playerImg: typeof p.playerImg === "string" && p.playerImg.startsWith("https://") ? p.playerImg : undefined,
        })).filter((p: SquadPlayer) => p.name),
      })),
    };
  } catch {
    return { status: "api-error", squads: [] };
  }
}
