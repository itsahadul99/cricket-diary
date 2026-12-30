"use client";
import { useEffect, useMemo, useState } from "react";
import { matches, matchTitle, type Match } from "@/lib/matches";
import { squadFor, squadMeta } from "@/lib/squads";
import { supabase } from "@/lib/supabase";
import AuthPanel from "./AuthPanel";
export type Entry={slug:string;stars:number;player:string;how:string;review:string;at:string};
export const KEY="cricket-diary-entries-v2";
export const loadEntries=():Entry[]=>{try{const v2=JSON.parse(localStorage.getItem(KEY)||"null");if(Array.isArray(v2))return v2;const v1=JSON.parse(localStorage.getItem("cricket-diary-entries-v1")||"[]");return v1.map((e:any)=>({...e,review:e.review||""}))}catch{return[]}};
export const saveEntries=(e:Entry[])=>localStorage.setItem(KEY,JSON.stringify(e));
export const matchState=(m:Match)=>{const now=Date.now(),start=new Date(m.startsAt).getTime(),dur=m.format==="Test"?5*864e5:8*36e5;if(now<start)return"Upcoming";if(now<start+dur)return m.format==="Test"?"In progress":"Today / live window";return"Completed — rate it"};
const fmtDate=(iso:string)=>new Date(iso).toLocaleString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})+" UTC";
export default function DiaryApp({initial}:{initial?:string}){
 const [entries,setEntries]=useState<Entry[]>([]);
 const [selected,setSelected]=useState<Match>(matches.find(m=>m.slug===initial)||matches[0]);
 const [stars,setStars]=useState(0);const [player,setPlayer]=useState("");const [playerQuery,setPlayerQuery]=useState("");
 const [how,setHow]=useState("TV");const [review,setReview]=useState("");const [msg,setMsg]=useState("");
 const [filter,setFilter]=useState("All");
 const [community,setCommunity]=useState<Record<string,{avg:number;n:number;topPlayer?:string}>>({});
 const [userEmail,setUserEmail]=useState("");const [synced,setSynced]=useState(false);const [schemaReady,setSchemaReady]=useState<boolean|null>(null);
 const applyEntry=(m:Match,list=entries)=>{const e=list.find(x=>x.slug===m.slug);setStars(e?.stars||0);setPlayer(e?.player||"");setPlayerQuery(e?.player||"");setHow(e?.how||"TV");setReview(e?.review||"")};
 useEffect(()=>{const e=loadEntries();setEntries(e);applyEntry(selected,e)},[]);// eslint-disable-line
 const loadCommunity=async()=>{if(!supabase)return;const {data,error}=await supabase.from("ratings").select("match_slug,stars,player_of_my_match");
  if(error||!data){setSchemaReady(false);return}setSchemaReady(true);
  const g:typeof community={};const votes:Record<string,Record<string,number>>={};
  data.forEach((r:any)=>{const c=g[r.match_slug]||{avg:0,n:0};c.avg=(c.avg*c.n+Number(r.stars))/(c.n+1);c.n++;g[r.match_slug]=c;
   if(r.player_of_my_match){votes[r.match_slug]=votes[r.match_slug]||{};votes[r.match_slug][r.player_of_my_match]=(votes[r.match_slug][r.player_of_my_match]||0)+1}});
  Object.entries(votes).forEach(([slug,v])=>{const top=Object.entries(v).sort((a,b)=>b[1]-a[1])[0];if(top&&g[slug])g[slug].topPlayer=top[0]});
  setCommunity(g)};
 const syncUser=async(user:any)=>{if(!supabase||!user)return;setUserEmail(user.email||"");
  const username=(user.email||"fan").split("@")[0].replace(/[^a-z0-9_]/gi,"").toLowerCase()+"_"+user.id.slice(0,6);
  const prof=await supabase.from("profiles").upsert({id:user.id,username,display_name:user.email?.split("@")[0]||"Cricket fan"},{onConflict:"id",ignoreDuplicates:true});
  if(prof.error){setSchemaReady(false);return}
  const local=loadEntries();
  if(local.length)await supabase.from("ratings").upsert(local.map(e=>({user_id:user.id,match_slug:e.slug,stars:e.stars,player_of_my_match:e.player||null,watched_how:e.how,review:e.review||null})),{onConflict:"user_id,match_slug"});
  const {data,error}=await supabase.from("ratings").select("match_slug,stars,player_of_my_match,watched_how,review,created_at").eq("user_id",user.id);
  if(!error&&data){const remote:Entry[]=data.map((r:any)=>({slug:r.match_slug,stars:Number(r.stars),player:r.player_of_my_match||"",how:r.watched_how||"TV",review:r.review||"",at:r.created_at}));
   const merged=[...remote,...local.filter(e=>!remote.some(r=>r.slug===e.slug))];setEntries(merged);saveEntries(merged);setSynced(true);setSchemaReady(true)}
  loadCommunity()};
 useEffect(()=>{if(!supabase)return;loadCommunity();
  supabase.auth.getSession().then(({data})=>{if(data.session?.user)syncUser(data.session.user)});
  const {data:sub}=supabase.auth.onAuthStateChange((_e,s)=>{if(s?.user)syncUser(s.user);else{setUserEmail("");setSynced(false)}});
  return()=>sub.subscription.unsubscribe()},[]);// eslint-disable-line
 const rate=async()=>{if(!stars){setMsg("Tap the stars first — how good was it, honestly?");return}
  const e:Entry={slug:selected.slug,stars,player,how,review:review.trim(),at:new Date().toISOString()};
  const next=[e,...entries.filter(x=>x.slug!==selected.slug)];setEntries(next);saveEntries(next);
  if(supabase&&userEmail){const {data}=await supabase.auth.getUser();
   if(data.user){const {error}=await supabase.from("ratings").upsert({user_id:data.user.id,match_slug:e.slug,stars,player_of_my_match:player||null,watched_how:how,review:e.review||null},{onConflict:"user_id,match_slug"});
    if(error){setSchemaReady(false);setMsg("Saved on this device. Account sync needs the one-time database setup.")}
    else{setSynced(true);setMsg("Saved to your account diary.");loadCommunity()}return}}
  setMsg("Saved. Create a free account below so this diary follows you to any device.")};
 const share=async()=>{const rating=stars||5;
  const text=`${matchTitle(selected)} — my rating ${rating}/5${player?`, player of my match: ${player}`:""}. Rate yours: https://cricketdiary.vercel.app/matches/${selected.slug}`;
  const c=document.createElement("canvas");c.width=1080;c.height=1350;const x=c.getContext("2d")!;
  x.fillStyle="#0A2E23";x.fillRect(0,0,1080,1350);x.fillStyle="#FAF6EE";x.beginPath();x.roundRect(64,64,952,1222,48);x.fill();
  x.textAlign="center";x.fillStyle="#0A2E23";x.font="600 40px Georgia";x.fillText("C R I C K E T   D I A R Y",540,180);
  x.font="700 96px Georgia";x.fillText(matchTitle(selected),540,340);
  x.font="38px Arial";x.fillStyle="#3D554B";x.fillText(`${selected.teamA} v ${selected.teamB}`,540,420);
  x.fillText(`${selected.competition.split("·")[0].trim()} · ${selected.ground}`,540,478);
  x.font="110px Arial";x.fillStyle="#E9A13B";x.fillText("★".repeat(Math.floor(rating))+(rating%1?"½":""),540,640);
  x.fillStyle="#0A2E23";x.font="700 58px Georgia";x.fillText(`My rating: ${rating.toFixed(1)} / 5`,540,745);
  x.font="42px Arial";if(player)x.fillText(`Player of my match: ${player}`,540,845);
  if(review.trim()){x.font="italic 38px Georgia";x.fillStyle="#3D554B";x.fillText(`“${review.trim().slice(0,64)}”`,540,935)}
  x.font="600 36px Arial";x.fillStyle="#0A2E23";x.fillText("cricketdiary.vercel.app",540,1170);
  const blob=await new Promise<Blob|null>(r=>c.toBlob(r,"image/png"));if(!blob)return;
  const file=new File([blob],"cricket-diary-card.png",{type:"image/png"});
  if(navigator.canShare?.({files:[file]})){try{await navigator.share({title:"Cricket Diary",text,files:[file]});return}catch{}}
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="cricket-diary-card.png";a.click();
  setMsg("Share card downloaded — post it on WhatsApp, Instagram, X or Facebook.")};
 const shown=matches.filter(m=>filter==="All"||m.competition.startsWith(filter)||(filter==="International"&&m.leagueSlug==="international-cricket"));
 const avg=entries.length?entries.reduce((a,e)=>a+e.stars,0)/entries.length:0;
 const taste=entries.length>=3?(avg>=4.3?"Thriller hunter":avg<=3.2?"Harsh critic":"Balanced watcher"):"New fan";
 const comm=community[selected.slug];
 const squads=useMemo(()=>[selected.teamA,selected.teamB].map(t=>({team:t,players:squadFor(t)})),[selected]);
 const q=playerQuery.trim().toLowerCase();
 return(<div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
  <div className="flex flex-wrap items-end justify-between gap-4">
   <div className="min-w-0"><p className="text-xs font-semibold tracking-[0.18em] text-ink-soft">TODAY & NEXT 14 DAYS · LEAGUES + INTERNATIONALS{userEmail?(synced?" · SYNCED":" · SIGNED IN"):""}</p>
   <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Rate the match.<br/>Keep the memory.</h1></div>
   <div className="flex gap-3 text-center">{[[String(entries.length),"logged"],[entries.length?avg.toFixed(1):"—","avg rating"],[taste,"taste"]].map(([v,l])=>
    <div key={l} className="rounded-2xl border border-line bg-white px-4 py-3"><p className="font-display text-xl font-semibold">{v}</p><p className="text-xs text-ink-soft">{l}</p></div>)}</div>
  </div>
  {schemaReady===false&&<p className="mt-5 rounded-2xl border border-amber/60 bg-white p-4 text-sm" role="status">Account database setup is pending one paste in Supabase (schema file in the repo). Ratings save safely on this device and merge into your account after setup. Sign-in links already work.</p>}
  <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_440px]">
   <section aria-label="Matches">
    <div className="flex gap-2 overflow-x-auto pb-2">{["All","Big Bash League","International"].map(f=>
     <button key={f} onClick={()=>setFilter(f)} className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${filter===f?"bg-ink text-paper":"border border-line bg-white"}`}>{f}</button>)}</div>
    <div className="mt-4 grid gap-3 sm:grid-cols-2">{shown.map(m=>{const e=entries.find(x=>x.slug===m.slug);const active=selected.slug===m.slug;
     return(<button key={m.slug} onClick={()=>{setSelected(m);applyEntry(m);setMsg("")}}
      className={`min-h-32 rounded-3xl border p-5 text-left ${active?"border-ink bg-ink text-paper":"border-line bg-white hover:border-ink/40"}`}>
      <p className={`text-xs font-semibold ${active?"text-paper/70":"text-ink-soft"}`}>{matchState(m)} · {fmtDate(m.startsAt)}</p>
      <p className="mt-2 font-display text-2xl font-semibold">{matchTitle(m)}</p>
      <p className={`mt-1 text-sm ${active?"text-paper/75":"text-ink-soft"}`}>{m.teamA} v {m.teamB}<br/>{m.competition} · {m.ground}, {m.city}</p>
      {e&&<p className="mt-2 text-amber">{"★".repeat(Math.floor(e.stars))}{e.stars%1?"½":""} <span className="text-xs">in your diary</span></p>}
     </button>)})}</div>
   </section>
   <aside className="h-fit min-w-0 rounded-[32px] border border-ink/10 bg-white p-6 shadow-[0_24px_48px_-24px_rgba(10,46,35,0.35)] lg:sticky lg:top-24">
    <p className="text-xs font-semibold tracking-[0.16em] text-ink-soft">{selected.competition.toUpperCase()} · {matchState(selected).toUpperCase()}</p>
    <h2 className="mt-2 font-display text-4xl font-semibold">{matchTitle(selected)}</h2>
    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{selected.teamA} v {selected.teamB}<br/>{selected.ground}, {selected.city} · {fmtDate(selected.startsAt)} · <a className="underline" href={selected.source} target="_blank" rel="noreferrer">fixture source</a></p>
    <div className="mt-6 flex" role="radiogroup" aria-label="Your rating">{[1,2,3,4,5].map(s=>
     <button key={s} role="radio" aria-checked={stars===s} aria-label={`${s} stars`} onClick={()=>setStars(stars===s?s-0.5:s)}
      className={`flex min-h-14 flex-1 items-center justify-center text-5xl ${stars>0&&s<=Math.ceil(stars)?"star-pop text-amber":"text-[#cfc4a8]"}`}>★</button>)}</div>
    <p className="text-sm text-ink-soft">{stars?`Your rating: ${stars.toFixed(1)} / 5 — tap same star again for a half.`:"Tap stars to rate. Tap again for a half star."}</p>
    <p className="mt-1 text-sm text-ink-soft">{comm?<>Community {comm.avg.toFixed(1)} from {comm.n} real rating{comm.n===1?"":"s"}{comm.topPlayer?<> · fans&apos; player: <strong>{comm.topPlayer}</strong></>:""}</>
     :<>No community ratings yet — yours could be the first. Only real fan ratings show here, no demo numbers.</>}</p>
    <label className="mt-5 block text-sm font-semibold">Player of my match
     <input value={playerQuery} onChange={e=>{setPlayerQuery(e.target.value);setPlayer("")}} placeholder="Search both squads…" className="mt-2 min-h-12 w-full rounded-2xl border border-line px-4 font-normal"/></label>
    {player?<p className="mt-2 rounded-full bg-paper px-4 py-2 text-sm font-semibold">★ {player} <button className="ml-2 underline" onClick={()=>{setPlayer("");setPlayerQuery("")}}>change</button></p>
    :<div className="mt-3 max-h-64 overflow-y-auto rounded-2xl border border-line">
      {squads.map(s=><div key={s.team}>
       <p className="sticky top-0 bg-paper px-4 py-2 text-xs font-bold tracking-wide">{s.team.toUpperCase()} SQUAD ({s.players.length})</p>
       {s.players.filter(pl=>!q||pl.name.toLowerCase().includes(q)||pl.role.toLowerCase().includes(q)).map(pl=>
        <button key={s.team+pl.name} onClick={()=>{setPlayer(pl.name);setPlayerQuery(pl.name)}}
         className="flex min-h-12 w-full items-center justify-between gap-3 border-t border-line/60 px-4 text-left hover:bg-paper">
         <span className="min-w-0 truncate font-medium">{pl.name}{pl.captain?" (c)":""}{pl.keeper?" †":""}</span>
         <span className="shrink-0 text-xs text-ink-soft">{pl.role}</span></button>)}
       {s.players.length===0&&<p className="px-4 py-3 text-sm text-ink-soft">Squad not published yet — type the name below.</p>}
      </div>)}
      {playerQuery.trim()&&<button onClick={()=>setPlayer(playerQuery.trim())} className="min-h-12 w-full border-t border-line px-4 text-left font-semibold">Use typed name: {playerQuery.trim()}</button>}
     </div>}
    <p className="mt-2 text-xs text-ink-soft">† wicketkeeper · Squads verified 30 Dec 2026{squadMeta[selected.teamA]?<> · <a className="underline" href={squadMeta[selected.teamA].sources[0]} target="_blank" rel="noreferrer">squad source</a></>:""}. Match-day XI can change.</p>
    <label className="mt-4 block text-sm font-semibold">Watched how
     <select value={how} onChange={e=>setHow(e.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-line bg-white px-4 font-normal">
      <option>TV</option><option>At the ground</option><option>Phone</option><option>Highlights</option><option>Radio / followed live</option></select></label>
    <label className="mt-4 block text-sm font-semibold">One-line review <span className="font-normal text-ink-soft">(optional, on your share card)</span>
     <input value={review} onChange={e=>setReview(e.target.value.slice(0,90))} placeholder="Day 5 thriller. Nobody blinked." className="mt-2 min-h-12 w-full rounded-2xl border border-line px-4 font-normal"/></label>
    <button onClick={rate} className="mt-6 min-h-14 w-full rounded-full bg-amber font-semibold text-ink">Save to my diary</button>
    <button onClick={share} className="mt-3 min-h-14 w-full rounded-full bg-ink font-semibold text-paper">Share rating card</button>
    {msg&&<p className="mt-4 rounded-2xl bg-paper p-4 text-sm" role="status">{msg}</p>}
    <div className="mt-6"><AuthPanel compact/></div>
   </aside>
  </div>
  <section className="mt-12"><h2 className="font-display text-3xl font-semibold">My diary</h2>
   {entries.length===0?<p className="mt-4 text-ink-soft">Nothing logged yet. Pick today&apos;s match above, tap stars, choose your player — that is the whole ritual.</p>
   :<div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{entries.map(e=>{const m=matches.find(x=>x.slug===e.slug);if(!m)return null;
     return(<article key={e.slug} className="rounded-3xl border border-line bg-white p-5">
      <p className="font-display text-2xl font-semibold">{matchTitle(m)}</p>
      <p className="text-xl text-amber">{"★".repeat(Math.floor(e.stars))}{e.stars%1?"½":""} <span className="text-sm text-ink-soft">{e.stars.toFixed(1)}</span></p>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{e.player?`Player of my match: ${e.player} · `:""}{e.how} · {m.ground}{e.review?<><br/>“{e.review}”</>:""}</p>
      <a className="mt-3 inline-block text-sm font-semibold underline" href={`/matches/${m.slug}`}>Match page</a></article>)})}</div>}
  </section>
 </div>)}