"use client";import PlayerAvatar from "./PlayerAvatar";import {squadFor} from "@/lib/squads";import type {Match} from "@/lib/matches";
export default function SquadGrid({match}:{match:Match}){
 return(<section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8" aria-label="Squads">
  <p className="text-xs font-bold tracking-[0.18em] text-ink-soft">THE PEOPLE YOU ARE RATING</p>
  <h2 className="mt-2 font-display text-4xl font-semibold">Squads, faces first.</h2>
  <p className="mt-3 max-w-2xl text-ink-soft">Photos load from Wikimedia Commons where a freely licensed image exists, with photographer credit. No photo stored here — initials stand in where none is licensed.</p>
  {[match.teamA,match.teamB].map(team=><div key={team} className="mt-10">
   <h3 className="font-display text-3xl font-semibold">{team} <span className="text-base text-ink-soft">({squadFor(team).length})</span></h3>
   <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
    {squadFor(team).slice(0,15).map(pl=><article key={pl.name} className="rounded-3xl border border-line bg-white p-4 text-center">
     <PlayerAvatar name={pl.name} size="lg" showCredit/>
     <p className="mt-3 font-semibold leading-tight">{pl.name}{pl.captain?" (c)":""}{pl.keeper?" †":""}</p>
     <p className="mt-1 text-sm text-ink-soft">{pl.role}</p></article>)}
   </div></div>)}
 </section>)}
