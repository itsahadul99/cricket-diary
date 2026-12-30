"use client";
import { useState } from "react";
export default function RatingDemo() {
  const [rating, setRating] = useState(0);
  const labels = ["", "Bore draw 😴", "Meh", "Decent watch", "Thriller!", "All-time classic 🏆"];
  return (
    <div className="rounded-3xl bg-[#fffdf7] p-6 shadow-xl text-center">
      <p className="tracking-[.3em] text-xs text-[#0b4a36] font-bold">MATCH DIARY</p>
      <h3 className="text-3xl font-black mt-2">AUS v NZ</h3>
      <p className="text-sm text-neutral-500">SCG Test · Day 5 thriller</p>
      <div className="flex justify-center gap-1 my-5" role="radiogroup" aria-label="Rate this match">
        {[1,2,3,4,5].map((s) => (
          <button key={s} onClick={() => setRating(s)} aria-label={`${s} stars`}
            className={`text-5xl min-w-12 min-h-12 transition ${s <= rating ? "text-[#f2b544] star-pop" : "text-neutral-300 hover:text-[#f2b544]"}`}>★</button>
        ))}
      </div>
      <p className="font-bold min-h-6">{rating ? `${rating}.0 / 5 — ${labels[rating]}` : "Tap to rate yours"}</p>
      {rating > 0 && <p className="mt-2 inline-block rounded-full bg-[#062e22] text-white text-sm px-4 py-1">🏅 First Rating earned · +10 streak XP</p>}
      <p className="mt-4 text-xs text-neutral-400">Unofficial fan diary · No logos/photos</p>
    </div>
  );
}
