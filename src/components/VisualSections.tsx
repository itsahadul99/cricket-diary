const posters = [
  { title: "AUS v NZ", meta: "SCG · Test", stars: 5, bg: "#0a2e23", tag: "Day 5 thriller", avatars: ["AR", "SM", "JK"] },
  { title: "IND v AUS", meta: "Nagpur · ODI", stars: 4, bg: "#7a2e1d", tag: "The chase", avatars: ["PK", "RD", "AN"] },
  { title: "BAN v ENG", meta: "Mirpur · T20", stars: 5, bg: "#14532d", tag: "Crowd knew", avatars: ["TH", "MR", "SA"] },
  { title: "ENG v IND", meta: "Lord's · Test", stars: 4, bg: "#1e3a5f", tag: "Last session", avatars: ["OB", "VK", "JS"] },
  { title: "PAK v NZ", meta: "Lahore · T20", stars: 3, bg: "#3f6212", tag: "Dew factor", avatars: ["BA", "KW", "FA"] },
  { title: "SA v AUS", meta: "Cape Town · ODI", stars: 4, bg: "#713f12", tag: "Collapse", avatars: ["TM", "DW", "RG"] },
];

function Poster({ p }: { p: typeof posters[number] }) {
  return (
    <article className="relative flex aspect-[3/4] min-w-0 flex-col overflow-hidden rounded-[24px] p-3.5 text-paper sm:p-5" style={{ background: p.bg }}>
      <div className="pointer-events-none absolute inset-y-0 right-3 flex gap-1.5 opacity-15 sm:right-4 sm:gap-2" aria-hidden="true">
        {[...Array(5)].map((_, i) => <span key={i} className="w-1.5 bg-paper sm:w-2" />)}
      </div>
      <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full border-4 border-paper/35 sm:h-28 sm:w-28" aria-hidden="true" />
      <p className="relative truncate text-[10px] font-semibold tracking-[0.18em] text-paper/75 sm:text-[11px] sm:tracking-[0.22em]">{p.meta.toUpperCase()}</p>
      <h3 className="relative mt-6 whitespace-nowrap font-display text-[20px] min-[380px]:text-[22px] font-semibold leading-none tracking-tight sm:mt-10 sm:text-4xl">{p.title}</h3>
      <p className="relative mt-2 truncate font-display text-base italic text-paper/85 sm:mt-3 sm:text-lg">{p.tag}</p>
      <div className="relative mt-auto flex items-end justify-between gap-2 pt-6">
        <div className="min-w-0">
          <p className="whitespace-nowrap text-sm tracking-[0.04em] text-amber sm:text-xl sm:tracking-[0.15em]">{"★".repeat(p.stars)}<span className="text-paper/30">{"★".repeat(5 - p.stars)}</span></p>
          <p className="mt-1 whitespace-nowrap text-[11px] font-medium text-paper/75 sm:text-xs">your rating</p>
        </div>
        <div className="hidden shrink-0 -space-x-2 min-[380px]:flex" aria-label="Friends who rated">
          {p.avatars.map((a) => (
            <span key={a} className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-paper/70 bg-paper text-[9px] font-bold text-ink sm:h-9 sm:w-9 sm:text-[11px]">{a}</span>
          ))}
        </div>
      </div>
    </article>
  );
}

export function PosterStrip() {
  return (
    <section aria-label="Match posters" className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-24">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {posters.map((p) => <Poster key={p.title} p={p} />)}
      </div>
      <p className="mt-4 text-sm text-ink-soft">Your diary as posters — every match you watched, as a card worth keeping. Sample cards, no logos or photos.</p>
    </section>
  );
}

const reasons = [
  { title: "Prove you watched it", body: "Anyone can say they saw the classic. Your diary is the receipt — date, ground, rating, your player of the match.", visual: "receipt" },
  { title: "Your taste identity", body: "Harsh critic or hopeless romantic? Your stars say it before you do. That identity is the happiness.", visual: "identity" },
  { title: "Compare and argue", body: "You gave it 5. Everyone gave it 4.2. That gap is a conversation, a rivalry, a group chat on fire.", visual: "compare" },
  { title: "Streaks and memory", body: "Daily leagues, daily national games. Keep the streak, collect grounds, and never lose a season again.", visual: "streak" },
];

function ReasonVisual({ kind }: { kind: string }) {
  if (kind === "receipt") return (
    <div className="rounded-2xl bg-white p-5 shadow-sm">
      <p className="text-[11px] font-semibold tracking-[0.2em] text-ink-soft">WATCHED · RECEIPT</p>
      <p className="mt-3 font-display text-3xl font-semibold">AUS v NZ</p>
      <p className="mt-1 text-sm text-ink-soft">SCG · Day 5 · with friends</p>
      <p className="mt-3 text-2xl tracking-[0.15em] text-amber">★★★★★</p>
      <div className="mt-4 border-t border-dashed border-line pt-3 text-xs text-ink-soft">Player of my match: my pick ✓</div>
    </div>);
  if (kind === "identity") return (
    <div className="rounded-2xl bg-ink p-5 text-paper">
      <div className="flex items-center gap-3">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-amber font-display text-xl font-bold text-ink">AH</span>
        <div><p className="font-display text-xl font-semibold">The Romantic</p><p className="text-sm text-paper/70">avg 4.1 · loves a chase</p></div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">{["Thriller hunter", "Test purist", "5★ giver"].map((b) => <span key={b} className="whitespace-nowrap rounded-full border border-paper/30 px-3 py-1.5 text-[11px] font-semibold sm:text-xs">{b}</span>)}</div>
    </div>);
  if (kind === "compare") return (
    <div className="rounded-2xl bg-white p-5 shadow-sm">
      {[["You", 100, "5.0", "bg-amber"], ["Friends", 76, "3.8", "bg-ink"], ["Everyone", 84, "4.2", "bg-ink-soft"]].map(([label, w, v, c]) => (
        <div key={label as string} className="mb-4 flex items-center gap-3 text-sm font-medium">
          <span className="w-20">{label}</span>
          <div className="h-2.5 flex-1 rounded-full bg-line"><div className={`h-full rounded-full ${c}`} style={{ width: `${w}%` }} /></div>
          <span>{v}</span>
        </div>))}
      <p className="font-display text-lg font-semibold">You loved it most. Defend it.</p>
    </div>);
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="flex items-baseline justify-between"><p className="font-display text-4xl font-semibold">38<span className="text-base text-ink-soft"> day streak</span></p><span className="rounded-full bg-amber px-3 py-1 text-xs font-bold text-ink">ON FIRE</span></div>
      <div className="mt-4 grid grid-cols-7 gap-1.5" aria-hidden="true">
        {[...Array(28)].map((_, i) => <span key={i} className={`aspect-square rounded-md ${i % 5 === 4 ? "bg-line" : "bg-ink"}`} style={{ opacity: i % 5 === 4 ? 1 : 0.35 + (i % 7) * 0.1 }} />)}
      </div>
    </div>);
}

export function WhyRate() {
  return (
    <section id="why-rate" className="scroll-mt-20 border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <p className="text-xs font-semibold tracking-[0.18em] text-ink-soft">WHY RATE AT ALL?</p>
        <h2 className="mt-6 max-w-2xl font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Because watching is forgettable. Rating makes it yours.
        </h2>
        <div className="mt-16 grid gap-10 sm:grid-cols-2">
          {reasons.map((r) => (
            <article key={r.title}>
              <ReasonVisual kind={r.visual} />
              <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight">{r.title}</h3>
              <p className="mt-2 max-w-md leading-relaxed text-ink-soft">{r.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Passport() {
  const stamps = [
    ["SCG", "Sydney", true], ["LORD'S", "London", true], ["MIRPUR", "Dhaka", true],
    ["WANKHEDE", "Mumbai", false], ["MCG", "Melbourne", false], ["NEW LANDS", "Cape Town", true],
  ] as const;
  return (
    <section id="passport" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24">
      <div className="grid items-center gap-12 md:grid-cols-2">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-ink-soft">GROUNDS PASSPORT</p>
          <h2 className="mt-6 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Collect grounds like stamps.</h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft">
            Watched there, or watched it on TV at 2am — stamp it either way. Complete a league.
            Complete a country. The empty spaces are the point.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {stamps.map(([name, city, got], i) => (
            <div key={name} className={`flex aspect-square flex-col items-center justify-center rounded-full border-4 border-dashed p-2 text-center sm:p-3 ${got ? "border-ink bg-white" : "border-line text-ink-soft/60"}`}
              style={{ transform: `rotate(${i % 2 ? 6 : -6}deg)` }}>
              <p className="max-w-full break-words font-display text-base font-bold leading-tight sm:text-lg">{name}</p>
              <p className="text-[11px] font-semibold tracking-[0.18em]">{city.toUpperCase()}</p>
              <p className="mt-1 text-sm text-amber">{got ? "★★★★" : "○ ○ ○"}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
