import RatingDemo from "@/components/RatingDemo";
const features = [
  ["⭐", "Rate every match", "Thriller or bore draw — your stars, your taste identity. Compare with friends and the community average."],
  ["🏏", "Player of my match", "Not the official award. Yours. The happiness is in being right before everyone else."],
  ["🗺️", "Grounds passport", "Collect stadiums you watched at or from. Complete leagues, complete countries."],
  ["🎁", "Season Wrapped", "Your year in cricket: best match, harshest rating, longest streak — a card worth sharing."],
  ["🔥", "Streaks & badges", "Daily leagues and national teams mean a match to log almost every day."],
  ["📋", "Lists", "Greatest chases, worst collapses, matches that made you cry. Rank them, share them."],
];
export default function Home() {
  const formAction = process.env.NEXT_PUBLIC_WAITLIST_FORM_ACTION || "https://formsubmit.co/itisahadul@gmail.com";
  return (
    <main>
      <header className="bg-[#062e22] text-[#f8f3e7]">
        <nav className="mx-auto max-w-6xl px-5 py-5 flex justify-between items-center">
          <span className="font-black text-xl">★ Cricket Diary</span>
          <a href="#waitlist" className="rounded-full bg-[#f2b544] text-[#062e22] font-bold px-5 py-3 min-h-12 inline-flex items-center">Join free waitlist</a>
        </nav>
        <section className="mx-auto max-w-6xl px-5 py-10 sm:py-14 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black leading-tight">Every match you watch. <span className="text-[#f2b544]">Rated.</span> Remembered.</h1>
            <p className="mt-5 text-lg text-emerald-100/80">The diary for cricket fans. Log the thriller and the bore draw, pick your player of the match, collect grounds — and feel that small happiness when your rating beats the community average.</p>
            <a href="#waitlist" className="mt-7 inline-block rounded-full bg-[#f2b544] text-[#062e22] font-black px-7 py-3 min-h-12 inline-flex items-center">Rate your first match →</a>
            <p className="mt-3 text-sm text-emerald-100/60">Free · Global · No betting, no logos — just fans</p>
          </div>
          <RatingDemo />
        </section>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-14">
        <h2 className="text-3xl font-black">The happiness loop</h2>
        <p className="mt-2 text-neutral-600">Rate → compare with everyone → streaks & badges → share your card. Daily leagues and national teams keep it alive.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
          {features.map(([icon, title, body]) => (
            <article key={title} className="rounded-3xl bg-white p-6 shadow-sm">
              <div className="text-3xl">{icon}</div><h3 className="font-black text-lg mt-2">{title}</h3><p className="text-neutral-600 mt-1">{body}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="waitlist" className="bg-[#0b4a36] text-white">
        <div className="mx-auto max-w-3xl px-5 py-14 text-center">
          <h2 className="text-3xl font-black">Join the free waitlist</h2>
          <p className="mt-2 text-emerald-100/80">Early fans get founding-member badge. We are validating demand honestly — no fake user numbers.</p>
          <form action={formAction} method="POST" className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            <input type="hidden" name="_subject" value="Cricket Diary waitlist" />
            <input required type="email" name="email" placeholder="you@email.com" className="rounded-full px-5 py-3 min-h-12 text-base text-black flex-1 w-full" />
            <button className="rounded-full bg-[#f2b544] text-[#062e22] font-black px-7 py-3 min-h-12">Join waitlist</button>
          </form>
          <p className="mt-3 text-xs text-emerald-100/60">One email at launch. No spam. Unofficial fan project, not affiliated with ICC or any board.</p>
        </div>
      </section>
      <footer className="mx-auto max-w-6xl px-5 py-8 text-sm text-neutral-500">© Cricket Diary · Unofficial fan diary · Match facts only, no logos/photos/betting.</footer>
    <nav aria-label="Mobile" className="fixed bottom-0 inset-x-0 z-50 bg-[#062e22]/95 backdrop-blur text-[#f8f3e7] sm:hidden" style={{paddingBottom:"env(safe-area-inset-bottom)"}}>
        <div className="grid grid-cols-3 text-center text-sm font-bold">
          <a href="#" className="py-3 min-h-12">🏠 Home</a>
          <a href="#waitlist" className="py-3 min-h-12 text-[#f2b544]">⭐ Rate</a>
          <a href="#waitlist" className="py-3 min-h-12">🎁 Wrapped</a>
        </div>
      </nav>
      <div className="h-16 sm:hidden" />
    </main>
  );
}
