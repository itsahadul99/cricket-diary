import RatingDemo from "@/components/RatingDemo";

const rows = [
  ["01", "Rate every match", "Thriller or bore draw — your stars become your taste identity. Compare with friends and the community average."],
  ["02", "Player of my match", "Not the official award. Yours. The small happiness of calling it before everyone else."],
  ["03", "Grounds passport", "Collect the stadiums you watched at, and the ones you only dream about. Complete leagues. Complete countries."],
  ["04", "Lists worth arguing about", "Greatest chases. Worst collapses. Matches that made you cry. Rank them, share them, defend them."],
];

export default function Home() {
  const formAction = process.env.NEXT_PUBLIC_WAITLIST_FORM_ACTION || "https://formsubmit.co/itisahadul@gmail.com";
  return (
    <main>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <a href="#" className="font-display text-xl font-semibold tracking-tight">
          Cricket Diary<span className="text-amber">.</span>
        </a>
        <a
          href="#waitlist"
          className="inline-flex min-h-12 items-center rounded-full bg-ink px-6 text-sm font-semibold text-paper transition-opacity hover:opacity-85"
        >
          Join the waitlist
        </a>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-16 px-5 pb-24 pt-10 sm:px-8 md:grid-cols-2 md:pt-16">
        <div className="rise">
          <p className="text-xs font-semibold tracking-[0.18em] text-ink-soft">A DIARY FOR CRICKET FANS</p>
          <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            Every match you watch. Rated. Remembered.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft">
            Leagues and national teams play almost every day. Log the thriller and the bore
            draw, pick your player of the match, and build a season only you could have watched.
          </p>
          <a
            href="#waitlist"
            className="mt-10 inline-flex min-h-14 items-center rounded-full bg-amber px-8 text-base font-semibold text-ink transition-transform hover:scale-[1.02]"
          >
            Rate your first match
          </a>
          <p className="mt-4 text-sm text-ink-soft">Free · Global · No betting, no logos — just fans</p>
        </div>
        <div className="rise-2">
          <RatingDemo />
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <h2 className="max-w-xl font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            The happiness is in the rating.
          </h2>
          <div className="mt-16">
            {rows.map(([num, title, body]) => (
              <article
                key={num}
                className="grid gap-2 border-t border-line py-8 sm:grid-cols-[64px_1fr_1.2fr] sm:gap-8"
              >
                <p className="font-display text-lg text-amber">{num}</p>
                <h3 className="font-display text-2xl font-semibold tracking-tight">{title}</h3>
                <p className="max-w-md leading-relaxed text-ink-soft">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ink text-paper">
        <div className="mx-auto grid max-w-6xl items-center gap-16 px-5 py-24 sm:px-8 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-paper/60">SEASON WRAPPED</p>
            <h2 className="mt-6 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              Your year in cricket, on one card.
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-paper/70">
              Best match. Harshest rating. Longest streak. The ground you still have not
              collected. A card worth sharing — and worth arguing about.
            </p>
          </div>
          <div className="rounded-[32px] bg-paper p-8 text-ink">
            <p className="text-xs font-semibold tracking-[0.18em] text-ink-soft">2026 WRAPPED</p>
            <p className="mt-8 font-display text-7xl font-semibold tracking-tight">
              147<span className="text-2xl text-ink-soft"> matches</span>
            </p>
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-line pt-6 text-center">
              {[
                ["4.1", "avg rating"],
                ["38", "day streak"],
                ["9", "grounds"],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="font-display text-3xl font-semibold">{value}</p>
                  <p className="mt-1 text-xs font-medium text-ink-soft">{label}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 text-sm text-ink-soft">
              Best match: <span className="font-semibold text-ink">AUS v NZ, SCG</span>{" "}
              <span className="tracking-[0.2em] text-amber">★★★★★</span>
            </p>
          </div>
        </div>
      </section>

      <section id="waitlist" className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Be there for the first ball.
          </h2>
          <p className="mt-6 leading-relaxed text-ink-soft">
            Early fans get a founding-member badge. We are validating demand honestly —
            no fake user numbers, ever.
          </p>
          <form action={formAction} method="POST" className="mt-10 flex flex-col gap-3 sm:flex-row">
            <input type="hidden" name="_subject" value="Cricket Diary waitlist" />
            <label className="sr-only" htmlFor="email">Email</label>
            <input
              id="email"
              required
              type="email"
              name="email"
              placeholder="you@email.com"
              className="min-h-14 flex-1 rounded-full border border-line bg-white px-6 text-base outline-none focus:border-ink"
            />
            <button className="min-h-14 rounded-full bg-ink px-8 font-semibold text-paper transition-opacity hover:opacity-85">
              Join free
            </button>
          </form>
          <p className="mt-4 text-sm text-ink-soft">One email at launch. No spam.</p>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-ink-soft sm:flex-row sm:justify-between sm:px-8">
          <p className="font-display font-semibold text-ink">Cricket Diary<span className="text-amber">.</span></p>
          <p>Unofficial fan diary · Not affiliated with the ICC or any board · Match facts only</p>
        </div>
      </footer>
    </main>
  );
}
