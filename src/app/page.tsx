import RatingDemo from "@/components/RatingDemo";
import Header from "@/components/Header";
import ShareCardDemo from "@/components/ShareCardDemo";

export default function Home() {
  const formAction = process.env.NEXT_PUBLIC_WAITLIST_FORM_ACTION || "https://formsubmit.co/itisahadul@gmail.com";
  return (
    <main>
      <Header />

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
            href="/app"
            className="mt-10 inline-flex min-h-14 items-center rounded-full bg-amber px-8 text-base font-semibold text-ink transition-transform hover:scale-[1.02]"
          >
            Rate your first match
          </a>
          <p className="mt-4 text-sm text-ink-soft">Free · Works now on your phone · No betting, no logos — just fans</p>
        </div>
        <div className="min-w-0">
          <RatingDemo />
        </div>
      </section>

      <section className="border-t border-line"><div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <h2 className="font-display text-3xl font-semibold">One match. Ten seconds. One card.</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-3">{[["1","Pick today's match","Live leagues and internationals, real scores."],["2","Rate it, pick your player","Stars, squad photo, one line if you want."],["3","Share your card","Your diary remembers. Your friends argue."]].map(([n,t,d])=>(
        <li key={n} className="rounded-3xl border border-line bg-white p-6"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-amber font-display text-lg font-bold">{n}</span><p className="mt-4 font-display text-2xl font-semibold">{t}</p><p className="mt-2 text-ink-soft">{d}</p></li>))}</ol>
        <a href="/app" className="mt-8 inline-flex min-h-14 items-center rounded-full bg-ink px-8 font-semibold text-paper">Start with today&apos;s match →</a>
      </div></section>
      <section id="share" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <ShareCardDemo />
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
