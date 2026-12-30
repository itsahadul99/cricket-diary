"use client";
import { useRef, useState } from "react";

const matches = [
  { id: "aus-nz", title: "AUS v NZ", meta: "SCG · Test · Day 5", line: "Nine down. Twelve needed.", hue: "#0a2e23" },
  { id: "ind-aus", title: "IND v AUS", meta: "Nagpur · ODI", line: "A chase that refused to die.", hue: "#7a2e1d" },
  { id: "ban-eng", title: "BAN v ENG", meta: "Mirpur · T20", line: "The crowd knew before the ball did.", hue: "#14532d" },
];

export default function ShareCardDemo() {
  const [match, setMatch] = useState(matches[0]);
  const [rating, setRating] = useState(5);
  const [status, setStatus] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  function drawCard() {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    canvas.width = 1080; canvas.height = 1350;
    ctx.fillStyle = match.hue; ctx.fillRect(0, 0, 1080, 1350);
    // pitch stripes
    ctx.globalAlpha = 0.14; ctx.fillStyle = "#faf6ee";
    for (let i = 0; i < 7; i++) ctx.fillRect(760 + i * 42, 0, 18, 1350);
    ctx.globalAlpha = 1;
    // ball seam circles
    ctx.strokeStyle = "rgba(250,246,238,.5)"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(900, 220, 130, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(900, 220, 92, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#faf6ee"; ctx.textAlign = "left";
    ctx.font = "600 34px Arial"; ctx.fillText("C R I C K E T   D I A R Y", 80, 110);
    ctx.font = "700 118px Georgia"; ctx.fillText(match.title, 76, 330);
    ctx.font = "42px Arial"; ctx.globalAlpha = .82; ctx.fillText(match.meta, 80, 410); ctx.globalAlpha = 1;
    ctx.font = "italic 52px Georgia"; ctx.fillText(match.line, 80, 540);
    ctx.fillStyle = "#e9a13b"; ctx.font = "110px Arial";
    ctx.fillText("★".repeat(rating) + "☆".repeat(5 - rating), 76, 730);
    ctx.fillStyle = "#faf6ee"; ctx.font = "700 58px Arial";
    ctx.fillText(`My rating: ${rating}.0 / 5`, 80, 830);
    ctx.font = "40px Arial"; ctx.globalAlpha = .85;
    ctx.fillText("Player of my match: my pick, my diary", 80, 930);
    ctx.fillText("Watched it. Rated it. Remembered it.", 80, 1000);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#e9a13b";
    ctx.beginPath(); ctx.roundRect(80, 1100, 520, 104, 52); ctx.fill();
    ctx.fillStyle = "#0a2e23"; ctx.font = "700 42px Arial"; ctx.fillText("Rate yours →", 130, 1168);
    ctx.fillStyle = "rgba(250,246,238,.75)"; ctx.font = "30px Arial";
    ctx.fillText("cricketdiary.vercel.app · unofficial fan diary", 80, 1280);
    return canvas;
  }

  async function download() {
    const canvas = drawCard(); if (!canvas) return;
    const a = document.createElement("a");
    a.download = `cricket-diary-${match.id}-${rating}star.png`;
    a.href = canvas.toDataURL("image/png"); a.click();
    setStatus("Card downloaded — post it anywhere.");
  }

  async function share() {
    const canvas = drawCard(); if (!canvas) return;
    const text = `${match.title} — my rating ${rating}/5 on Cricket Diary`;
    try {
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
      const file = blob ? new File([blob], "cricket-diary-card.png", { type: "image/png" }) : null;
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "Cricket Diary", text });
        setStatus("Shared. That is the whole point.");
      } else if (navigator.share) {
        await navigator.share({ title: "Cricket Diary", text, url: location.href });
        setStatus("Shared. Download the card for the image version.");
      } else {
        await navigator.clipboard.writeText(`${text} ${location.href}`);
        setStatus("Caption copied — download the card and post both.");
      }
    } catch { setStatus("Share cancelled — download still works."); }
  }

  return (
    <div className="grid items-center gap-10 md:grid-cols-2 md:gap-12">
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-[0.18em] text-ink-soft">SHARE IT</p>
        <h2 className="mt-6 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Yes — one tap to social media.
        </h2>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft">
          Every rating becomes a poster card. Pick a match, tap your stars, then share the
          image to WhatsApp, Instagram, X or Facebook — or download it. Try it right here:
        </p>
        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Choose match">
          {matches.map((m) => (
            <button key={m.id} onClick={() => setMatch(m)}
              className={`min-h-12 rounded-full px-5 text-sm font-semibold ${match.id === m.id ? "bg-ink text-paper" : "border border-line bg-white"}`}>
              {m.title}
            </button>
          ))}
        </div>
        <div className="mt-4 flex gap-1" role="radiogroup" aria-label="Your rating">
          {[1,2,3,4,5].map((s) => (
            <button key={s} role="radio" aria-checked={rating===s} aria-label={`${s} stars`} onClick={() => setRating(s)}
              className={`flex min-h-12 min-w-12 items-center justify-center text-4xl ${s<=rating ? "star-pop text-amber" : "text-line"}`}>★</button>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button onClick={share} className="min-h-14 rounded-full bg-amber px-8 font-semibold text-ink">Share card</button>
          <button onClick={download} className="min-h-14 rounded-full bg-ink px-8 font-semibold text-paper">Download PNG</button>
        </div>
        <p className="mt-4 min-h-6 text-sm font-medium text-ink-soft" aria-live="polite">{status}</p>
        <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
      </div>

      <div aria-label="Share card preview" className="relative mx-auto flex min-h-[480px] w-full max-w-[420px] flex-col overflow-hidden rounded-[32px] p-6 text-paper shadow-[0_32px_64px_-24px_rgba(10,46,35,0.45)] transition-colors sm:aspect-[4/5] sm:min-h-0 sm:p-8" style={{ background: match.hue }}>
        <div className="absolute inset-y-0 right-8 flex gap-3 opacity-15" aria-hidden="true">
          {[...Array(6)].map((_,i)=><span key={i} className="w-3 bg-paper" />)}
        </div>
        <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full border-4 border-paper/40" aria-hidden="true" />
        <div className="absolute -right-2 -top-2 h-28 w-28 rounded-full border-4 border-paper/30" aria-hidden="true" />
        <p className="relative text-xs font-semibold tracking-[0.3em]">CRICKET DIARY</p>
        <p className="relative mt-10 whitespace-nowrap font-display text-[44px] font-semibold leading-none tracking-tight sm:mt-14 sm:text-6xl">{match.title}</p>
        <p className="relative mt-3 text-paper/80">{match.meta}</p>
        <p className="relative mt-6 font-display text-xl italic sm:mt-8 sm:text-2xl">{match.line}</p>
        <p className="relative mt-6 whitespace-nowrap text-4xl tracking-[0.06em] text-amber sm:mt-8 sm:text-5xl sm:tracking-[0.1em]">{"★".repeat(rating)}<span className="text-paper/30">{"★".repeat(5-rating)}</span></p>
        <p className="relative mt-3 font-display text-2xl font-semibold sm:mt-4 sm:text-3xl">My rating: {rating}.0 / 5</p>
        <span className="relative mt-auto translate-y-0 pt-0 inline-flex min-h-12 w-fit items-center rounded-full bg-amber px-6 font-semibold text-ink">Rate yours →</span>
        <p className="relative mt-6 text-xs text-paper/70">cricketdiary.vercel.app · unofficial fan diary</p>
      </div>
    </div>
  );
}
