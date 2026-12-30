"use client";
import { useState } from "react";

const labels = ["", "Bore draw", "Meh", "Decent watch", "Thriller", "All-time classic"];
const community = 4.2;

export default function RatingDemo() {
  const [rating, setRating] = useState(0);
  return (
    <div className="mx-auto w-full min-w-0 max-w-[360px] rounded-[40px] border border-ink/10 bg-white p-3 shadow-[0_32px_64px_-24px_rgba(10,46,35,0.35)]">
      <div className="rounded-[32px] bg-paper px-5 py-7 sm:px-6 sm:py-8">
        <div className="flex items-baseline justify-between">
          <p className="text-xs font-semibold tracking-[0.18em] text-ink-soft">YOUR DIARY</p>
          <p className="text-xs font-semibold text-ink-soft">12-day streak</p>
        </div>

        <div className="mt-8 border-t border-line pt-6">
          <p className="text-xs text-ink-soft">SCG · Test · Day 5</p>
          <h3 className="mt-1 font-display text-4xl font-semibold tracking-tight">AUS v NZ</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Nine wickets down. Twelve runs needed. You were there for all of it.
          </p>
        </div>

        <div className="mt-6 flex items-center" role="radiogroup" aria-label="Rate this match">
          {[1, 2, 3, 4, 5].map((s) => (
            <button
              key={s}
              onClick={() => setRating(s)}
              aria-label={`${s} stars`}
              aria-checked={rating === s}
              role="radio"
              className={`flex min-h-12 flex-1 items-center justify-center text-4xl leading-none transition-colors ${
                s <= rating ? "star-pop text-amber" : "text-[#cfc4a8] hover:text-amber"
              }`}
            >
              ★
            </button>
          ))}
        </div>

        <div className="min-h-16">
          {rating === 0 ? (
            <p className="text-sm font-medium text-ink-soft">Tap to rate yours.</p>
          ) : (
            <div>
              <p className="font-display text-xl font-semibold">
                {rating}.0 — {labels[rating]}
              </p>
              <div className="mt-3 space-y-2 text-xs font-medium text-ink-soft">
                <div className="flex items-center gap-3">
                  <span className="w-16">You</span>
                  <div className="h-1.5 flex-1 rounded-full bg-line">
                    <div className="h-full rounded-full bg-amber transition-all duration-500" style={{ width: `${rating * 20}%` }} />
                  </div>
                  <span>{rating}.0</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-16">Everyone</span>
                  <div className="h-1.5 flex-1 rounded-full bg-line">
                    <div className="h-full rounded-full bg-ink transition-all duration-500" style={{ width: `${community * 20}%` }} />
                  </div>
                  <span>{community}</span>
                </div>
              </div>
              <p className="mt-3 text-sm font-semibold">
                {rating > community
                  ? "You loved it more than everyone. Taste."
                  : rating < community
                    ? "Harsh. The diary remembers."
                    : "Right with the crowd."}
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 space-y-0 border-t border-line text-sm">
          {[
            ["IND v AUS", "Nagpur · ODI", "★★★★"],
            ["MI v CSK", "Wankhede · T20", "★★★"],
          ].map(([match, meta, stars]) => (
            <div key={match} className="flex items-baseline justify-between border-b border-line py-3">
              <div>
                <p className="font-semibold">{match}</p>
                <p className="text-xs text-ink-soft">{meta}</p>
              </div>
              <p className="tracking-[0.2em] text-amber">{stars}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
