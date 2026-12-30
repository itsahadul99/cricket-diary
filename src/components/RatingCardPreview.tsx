"use client";import PlayerAvatar,{usePlayerImage} from "./PlayerAvatar";import {matchTitle,type Match} from "@/lib/matches";
export default function RatingCardPreview({match,stars,player,review,how,community,playerImageUrl}:{match:Match;stars:number;player:string;review:string;how:string;community?:{avg:number;n:number};playerImageUrl?:string}){
 const wiki=usePlayerImage(player);const img=playerImageUrl?{url:playerImageUrl,credit:"CricketData",license:"provider image",source:"https://cricketdata.org"}:wiki;
 return(<section aria-label="Live rating card preview" className="overflow-hidden rounded-[32px] bg-ink text-paper shadow-[0_28px_56px_-24px_rgba(10,46,35,.55)]">
  <div className="relative min-h-[420px] p-6">
   {img&&<img src={img.url} alt="" className="absolute inset-0 h-full w-full object-cover object-top opacity-45"/>}
   <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-transparent"/>
   <div className="relative flex min-h-[372px] flex-col">
    <div className="flex items-center justify-between gap-3"><p className="text-xs font-bold tracking-[0.22em]">CRICKET DIARY</p><span className="rounded-full bg-paper px-3 py-1 text-xs font-bold text-ink">LIVE PREVIEW</span></div>
    <div className="mt-auto">
     <p className="text-sm font-semibold text-paper/80">{match.competition} · {match.ground}</p>
     <h3 className="mt-1 font-display text-5xl font-semibold leading-none">{matchTitle(match)}</h3>
     <p className="mt-2 text-paper/85">{match.teamA} v {match.teamB}</p>
     <p className="mt-4 text-4xl tracking-[0.08em] text-amber" aria-label={`${stars} stars`}>{"★".repeat(Math.floor(stars))}{stars%1?"½":""}{"☆".repeat(Math.max(0,5-Math.ceil(stars)))}</p>
     <p className="font-display text-2xl font-semibold">{stars?`My rating ${stars.toFixed(1)} / 5`:"Tap stars — your card builds itself"}</p>
     {player&&<div className="mt-4 flex items-center gap-3"><PlayerAvatar name={player} size="md"/><div className="min-w-0"><p className="text-xs font-bold tracking-widest text-paper/70">PLAYER OF MY MATCH</p><p className="truncate text-xl font-bold">{player}</p></div></div>}
     {review&&<p className="mt-4 font-display text-xl italic leading-snug">“{review}”</p>}
     <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold"><span className="rounded-full bg-paper/15 px-3 py-2">Watched: {how}</span>
      {community&&<span className="rounded-full bg-paper/15 px-3 py-2">Fans {community.avg.toFixed(1)} · {community.n} ratings</span>}
      <span className="rounded-full bg-amber px-3 py-2 text-ink">cricketdiary.vercel.app</span></div>
     {img&&<a href={img.source} target="_blank" rel="noreferrer" className="mt-3 block text-[10px] text-paper/70 underline">Photo: {img.credit} · {img.license}</a>}
    </div>
   </div>
  </div>
 </section>)}
