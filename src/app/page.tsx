import RatingDemo from "@/components/RatingDemo";
import ShareCardDemo from "@/components/ShareCardDemo";
import { Passport, PosterStrip, WhyRate } from "@/components/VisualSections";

export default function Home() {
  const formAction = process.env.NEXT_PUBLIC_WAITLIST_FORM_ACTION || "https://formsubmit.co/itisahadul@gmail.com";
  return (
    <main>
      <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper/90 shadow-[0_8px_30px_-18px_rgba(10,46,35,0.45)] backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3 sm:px-8">
          <a href="#" className="flex shrink-0 items-center gap-2 font-display text-lg font-semibold tracking-tight sm:text-xl" aria-label="Cricket Diary home">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-base text-amber" aria-hidden="true">★</span>
            <span>Cricket Diary<span className="text-amber">.</span></span>
          </a>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-ink-soft md:flex" aria-label="Sections">
            <a className="hover:text-ink" href="#why-rate">Why rate</a>
            <a className="hover:text-ink" href="#share">Share</a>
            <a className="hover:text-ink" href="#passport">Passport</a>
          </nav>
          <a
            href="#waitlist"
            className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full bg-ink px-4 text-sm font-semibold text-paper transition-opacity hover:opacity-85 sm:min-h-12 sm:px-6"
          >
            Join waitlist
          </a>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-10 sm:px-8 md:grid-cols-2 md:gap-16 md:pt-16">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-[0.18em] text-ink-soft">A DIARY FOR CRICKET FANS</p>
          <h1 className="mt-6 font-display text-[42px] font-semibold leading-[1.02] sm:text-6xl tracking-tight lg:text-7xl">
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
        <div className="min-w-0">
          <RatingDemo />
        </div>
      </section>

      <PosterStrip />
      <WhyRate />
      <section id="share" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <ShareCardDemo />
        </div>
      </section>
      <Passport />
      <section className="bg-ink text-paper">
        <div className="mx-auto grid max-w-6xl items-center gap-16 px-5 py-16 sm:px-8 sm:py-24 md:grid-cols-2">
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
          <div className="min-w-0 rounded-[32px] bg-paper p-6 text-ink sm:p-8">
            <p className="text-xs font-semibold tracking-[0.18em] text-ink-soft">2026 WRAPPED</p>
            <p className="mt-8 flex flex-wrap items-baseline gap-x-3 font-display font-semibold tracking-tight">
              <span className="text-6xl sm:text-7xl">147</span>
              <span className="text-xl text-ink-soft">matches</span>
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

      <section id="waitlist" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24">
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
