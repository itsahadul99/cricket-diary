"use client";
import { useEffect, useMemo, useState } from "react";
import { matches, matchTitle, type Match } from "@/lib/matches";
import { squadFor, squadMeta } from "@/lib/squads";
import { supabase } from "@/lib/supabase";
import AuthPanel from "./AuthPanel";
import RatingCardPreview from "./RatingCardPreview";
import PlayerAvatar,{usePlayerImage} from "./PlayerAvatar";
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
 const [filter,setFilter]=useState("All");const [view,setView]=useState<"today"|"rate"|"share"|"diary">("today");const [showAll,setShowAll]=useState(false);const [showSquad,setShowSquad]=useState(false);
 const [liveMatches,setLiveMatches]=useState<Match[]|null>(null);
 const [liveStatus,setLiveStatus]=useState<"loading"|"live-api"|"not-configured"|"api-error">("loading");
 const [apiSquads,setApiSquads]=useState<{team:string;players:{name:string;role:string;playerImg?:string}[]}[]|null>(null);
 const [community,setCommunity]=useState<Record<string,{avg:number;n:number;topPlayer?:string}>>({});
 const [userEmail,setUserEmail]=useState("");const [synced,setSynced]=useState(false);const [schemaReady,setSchemaReady]=useState<boolean|null>(null);
 const applyEntry=(m:Match,list=entries)=>{const e=list.find(x=>x.slug===m.slug);setStars(e?.stars||0);setPlayer(e?.player||"");setPlayerQuery(e?.player||"");setHow(e?.how||"TV");setReview(e?.review||"")};
 useEffect(()=>{const e=loadEntries();setEntries(e);applyEntry(selected,e);
  fetch("/api/live-matches").then(r=>r.json()).then(j=>{
   setLiveStatus(j.status||"api-error");
   if(j.status==="live-api"&&Array.isArray(j.matches)&&j.matches.length){
    setLiveMatches(j.matches);
    const first=j.matches.find((m:Match)=>m.slug===initial)||j.matches[0];
    setSelected(first);applyEntry(first,e);
   }
  }).catch(()=>setLiveStatus("api-error"));
 },[]);// eslint-disable-line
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
    else{setSynced(true);setMsg("Saved to your account diary.");loadCommunity();setView("share")}return}}
  setMsg("Saved to your diary.");setView("share")};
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
  if(playerImg){try{const im=new Image();im.crossOrigin="anonymous";await new Promise((res,rej)=>{im.onload=res;im.onerror=rej;im.src=playerImg.url});
   x.save();x.beginPath();x.arc(540,1010,72,0,Math.PI*2);x.clip();x.drawImage(im,468,938,144,144);x.restore();
   x.font="24px Arial";x.fillStyle="#3D554B";x.fillText(`Photo: ${playerImg.credit.slice(0,42)} · ${playerImg.license}`,540,1125)}catch{}}
  const blob=await new Promise<Blob|null>(r=>c.toBlob(r,"image/png"));if(!blob)return;
  const file=new File([blob],"cricket-diary-card.png",{type:"image/png"});
  if(navigator.canShare?.({files:[file]})){try{await navigator.share({title:"Cricket Diary",text,files:[file]});return}catch{}}
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="cricket-diary-card.png";a.click();
  setMsg("Share card downloaded — post it on WhatsApp, Instagram, X or Facebook.")};
 const allMatches=liveMatches&&liveMatches.length?liveMatches:matches;
 const shown=allMatches.filter(m=>filter==="All"||m.competition.startsWith(filter)||(filter==="International"&&m.leagueSlug==="international-cricket")||(liveMatches&&filter!=="All"&&m.competition.toLowerCase().includes(filter.toLowerCase().split(" ")[0])));
 const avg=entries.length?entries.reduce((a,e)=>a+e.stars,0)/entries.length:0;
 const taste=entries.length>=3?(avg>=4.3?"Thriller hunter":avg<=3.2?"Harsh critic":"Balanced watcher"):"New fan";
 const comm=community[selected.slug];const playerImg=usePlayerImage(player);
 const localSquads=useMemo(()=>[selected.teamA,selected.teamB].map(t=>({team:t,players:squadFor(t)})),[selected]);
 const squads=apiSquads&&apiSquads.length?apiSquads:localSquads;
 useEffect(()=>{setApiSquads(null);if(!selected.apiId)return;let live=true;
  fetch(`/api/match-squad?id=${encodeURIComponent(selected.apiId)}`).then(r=>r.json())
   .then(j=>{if(live&&j.status==="live-api"&&j.squads?.length)setApiSquads(j.squads)}).catch(()=>{});
  return()=>{live=false}},[selected.apiId]);
 const q=playerQuery.trim().toLowerCase();
 const pick=(m:Match)=>{setSelected(m);applyEntry(m);setMsg("");setShowSquad(false);setView("rate");window.scrollTo({top:0})};
 const featured=allMatches[0];
 const navBtn=(v:typeof view,label:string,icon:string)=>(<button key={v} onClick={()=>{setView(v);window.scrollTo({top:0})}} aria-current={view===v?"page":undefined} className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold ${view===v?"text-ink":"text-ink-soft"}`}><span className={`flex h-7 w-12 items-center justify-center rounded-full text-base ${view===v?"bg-amber":""}`}>{icon}</span>{label}</button>);
 const matchRow=(m:Match)=>{const e=entries.find(x=>x.slug===m.slug);return(
  <button key={m.slug} onClick={()=>pick(m)} className="flex w-full items-center gap-3 rounded-3xl border border-line bg-white p-4 text-left active:scale-[0.99]">
   <span className="flex shrink-0 -space-x-2">{[m.teamAImg,m.teamBImg].map((img,i)=>img?<img key={i} src={img} alt="" loading="lazy" className="h-11 w-11 rounded-full bg-paper object-contain ring-2 ring-white"/>:<span key={i} className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-xs font-bold text-paper ring-2 ring-white">{i?m.shortB:m.shortA}</span>)}</span>
   <span className="min-w-0 flex-1"><span className="block truncate font-display text-lg font-semibold">{matchTitle(m)}</span>
   <span className="block truncate text-sm text-ink-soft">{m.statusText||`${m.competition} · ${fmtDate(m.startsAt)}`}</span>
   {e&&<span className="text-sm text-amber">{"★".repeat(Math.floor(e.stars))}{e.stars%1?"½":""} <span className="text-ink-soft">in your diary</span></span>}</span>
   <span className="shrink-0 rounded-full bg-paper px-3 py-2 text-sm font-bold">{e?"Edit":"Rate →"}</span></button>)};
 return(<div className="mx-auto max-w-3xl px-5 pb-28 pt-6 sm:px-8 sm:pt-10">
  {view==="today"&&<>
   <p className="text-xs font-bold tracking-[0.18em] text-ink-soft">CRICKET DIARY · {liveStatus==="live-api"?"LIVE DATA":"FIXTURES"}</p>
   <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">What did you watch today?</h1>
   <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-soft">Pick a match, rate it in 10 seconds, get your card. That is the whole ritual.</p>
   {featured&&<section className="mt-6 rounded-[32px] bg-ink p-6 text-paper" aria-label="Featured match">
    <p className="text-xs font-bold tracking-[0.16em] text-paper/70">{matchState(featured).toUpperCase()} · {featured.competition.toUpperCase()}</p>
    <h2 className="mt-3 font-display text-4xl font-semibold leading-tight">{featured.teamA}<br/><span className="text-paper/50">v</span> {featured.teamB}</h2>
    {featured.statusText&&<p className="mt-3 font-semibold">{featured.statusText}</p>}
    {featured.scoreLines&&featured.scoreLines.length>0&&<p className="mt-1 text-sm text-paper/75">{featured.scoreLines.join(" · ")}</p>}
    <button onClick={()=>pick(featured)} className="mt-6 min-h-14 w-full rounded-full bg-amber text-base font-bold text-ink">Rate this match →</button>
    <p className="mt-3 text-center text-sm text-paper/70">10 seconds · no account needed to start</p></section>}
   <h2 className="mt-8 font-display text-2xl font-semibold">More matches</h2>
   <div className="mt-3 flex gap-2 overflow-x-auto pb-1">{["All","Big Bash League","International"].map(f=>
    <button key={f} onClick={()=>setFilter(f)} className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${filter===f?"bg-ink text-paper":"border border-line bg-white"}`}>{f}</button>)}</div>
   <div className="mt-3 grid gap-3">{shown.slice(1,showAll?undefined:7).map(matchRow)}</div>
   {!showAll&&shown.length>7&&<button onClick={()=>setShowAll(true)} className="mt-4 min-h-12 w-full rounded-full border border-line bg-white font-semibold">Show all {shown.length} matches</button>}
   {shown.length===0&&<p className="mt-4 rounded-3xl border border-line bg-white p-5 text-ink-soft">No matches in this filter right now. Try All.</p>}
  </>}
  {view==="rate"&&<>
   <button onClick={()=>setView("today")} className="min-h-11 rounded-full border border-line bg-white px-4 font-semibold">← All matches</button>
   <p className="mt-5 text-xs font-bold tracking-[0.16em] text-ink-soft">STEP 1 OF 2 · RATE IN 10 SECONDS</p>
   <h1 className="mt-2 font-display text-4xl font-semibold leading-tight">{selected.teamA} v {selected.teamB}</h1>
   <p className="mt-2 text-sm text-ink-soft">{selected.competition} · {selected.ground}, {selected.city}</p>
   {selected.statusText&&<p className="mt-4 rounded-2xl bg-white border border-line p-4 font-semibold">{selected.statusText}{selected.scoreLines&&selected.scoreLines.length>0&&<span className="mt-1 block text-sm font-normal text-ink-soft">{selected.scoreLines.join(" · ")}</span>}</p>}
   <h2 className="mt-7 text-base font-bold">How good was it?</h2>
   <div className="mt-1 flex" role="radiogroup" aria-label="Your rating">{[1,2,3,4,5].map(s=>
    <button key={s} role="radio" aria-checked={stars===s} aria-label={`${s} stars`} onClick={()=>setStars(stars===s?s-0.5:s)}
     className={`flex min-h-16 flex-1 items-center justify-center text-6xl ${stars>0&&s<=Math.ceil(stars)?"star-pop text-amber":"text-[#cfc4a8]"}`}>★</button>)}</div>
   <p className="text-sm text-ink-soft">{stars?`${stars.toFixed(1)} / 5 · tap same star for a half`:"Tap a star. That is the main thing."}</p>
   <h2 className="mt-7 text-base font-bold">Your player of the match <span className="font-normal text-ink-soft">(optional)</span></h2>
   {player?<p className="mt-3 flex items-center gap-3 rounded-full bg-white border border-line py-2 pl-2 pr-4 font-semibold"><PlayerAvatar name={player} size="sm"/>★ {player}<button className="ml-auto underline" onClick={()=>{setPlayer("");setPlayerQuery("");setShowSquad(true)}}>change</button></p>
   :<><input value={playerQuery} onChange={e=>{setPlayerQuery(e.target.value);setShowSquad(true)}} onFocus={()=>setShowSquad(true)} placeholder="Search both squads…" aria-label="Search player" className="mt-3 min-h-12 w-full rounded-2xl border border-line bg-white px-4"/>
   {showSquad&&<div className="mt-3 max-h-72 overflow-y-auto rounded-2xl border border-line bg-white">
    {squads.map(s=><div key={s.team}><p className="sticky top-0 bg-paper px-4 py-2 text-xs font-bold">{s.team.toUpperCase()} ({s.players.length})</p>
     {s.players.filter(pl=>!q||pl.name.toLowerCase().includes(q)).map(pl=>
      <button key={s.team+pl.name} onClick={()=>{setPlayer(pl.name);setPlayerQuery(pl.name);setShowSquad(false)}} className="flex min-h-12 w-full items-center gap-3 border-t border-line/60 px-4 text-left">
       {(pl as any).playerImg?<img src={(pl as any).playerImg} alt="" loading="lazy" className="h-11 w-11 rounded-full object-cover object-top"/>:<PlayerAvatar name={pl.name} size="sm"/>}
       <span className="min-w-0 flex-1 truncate font-medium">{pl.name}</span><span className="text-xs text-ink-soft">{pl.role}</span></button>)}
     {s.players.length===0&&<p className="px-4 py-3 text-sm text-ink-soft">Squad not published yet — type a name.</p>}</div>)}
    {playerQuery.trim()&&<button onClick={()=>{setPlayer(playerQuery.trim());setShowSquad(false)}} className="min-h-12 w-full border-t border-line px-4 text-left font-semibold">Use typed name: {playerQuery.trim()}</button>}
   </div>}</>}
   <details className="mt-6 rounded-2xl border border-line bg-white p-4"><summary className="min-h-11 cursor-pointer font-semibold">Add details (optional)</summary>
    <label className="mt-3 block text-sm font-semibold">Watched how<select value={how} onChange={e=>setHow(e.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-line bg-white px-4 font-normal"><option>TV</option><option>At the ground</option><option>Phone</option><option>Highlights</option><option>Radio / followed live</option></select></label>
    <label className="mt-4 block text-sm font-semibold">One-line review<input value={review} onChange={e=>setReview(e.target.value.slice(0,90))} placeholder="Day 5 thriller. Nobody blinked." className="mt-2 min-h-12 w-full rounded-2xl border border-line px-4 font-normal"/></label>
   </details>
   <h2 className="mt-8 text-base font-bold">Your card, live</h2>
   <div className="mt-3"><RatingCardPreview match={selected} stars={stars} player={player} review={review} how={how} community={comm} playerImageUrl={(squads.flatMap(s=>s.players).find(pl=>pl.name===player) as any)?.playerImg}/></div>
   {msg&&<p className="mt-4 rounded-2xl bg-white border border-line p-4 text-sm" role="status">{msg}</p>}
   <button onClick={rate} disabled={!stars} className="mt-6 min-h-14 w-full rounded-full bg-amber text-base font-bold text-ink disabled:opacity-40">{stars?"Save & get my card →":"Tap stars first"}</button>
  </>}
  {view==="share"&&<>
   <p className="text-xs font-bold tracking-[0.16em] text-ink-soft">STEP 2 OF 2 · DONE</p>
   <h1 className="mt-2 font-display text-4xl font-semibold">Saved. Now show it.</h1>
   <p className="mt-3 text-ink-soft">Your card is ready. Share it, then your diary keeps the memory.</p>
   <div className="mt-6"><RatingCardPreview match={selected} stars={stars} player={player} review={review} how={how} community={comm} playerImageUrl={(squads.flatMap(s=>s.players).find(pl=>pl.name===player) as any)?.playerImg}/></div>
   <button onClick={share} className="mt-6 min-h-14 w-full rounded-full bg-ink text-base font-bold text-paper">Share my card</button>
   <button onClick={()=>setView("diary")} className="mt-3 min-h-14 w-full rounded-full bg-amber font-bold text-ink">See my diary</button>
   <button onClick={()=>setView("today")} className="mt-3 min-h-12 w-full rounded-full border border-line bg-white font-semibold">Rate another match</button>
   {msg&&<p className="mt-4 rounded-2xl bg-white border border-line p-4 text-sm" role="status">{msg}</p>}
   {!userEmail&&<div className="mt-8"><h2 className="font-display text-2xl font-semibold">Keep this diary on every device</h2><p className="mt-2 text-sm text-ink-soft">Free account, magic link, no password to remember.</p><div className="mt-4"><AuthPanel compact/></div></div>}
  </>}
  {view==="diary"&&<>
   <p className="text-xs font-bold tracking-[0.16em] text-ink-soft">MY DIARY{userEmail?(synced?" · SYNCED":" · SIGNED IN"):""}</p>
   <h1 className="mt-2 font-display text-4xl font-semibold">{entries.length?`${entries.length} match${entries.length===1?"":"es"} remembered.`:"Your diary is empty."}</h1>
   {entries.length>0&&<p className="mt-3 text-ink-soft">Average {avg.toFixed(1)} ★ · {taste}</p>}
   {entries.length===0?<div className="mt-6 rounded-[32px] border border-line bg-white p-6"><p className="text-ink-soft">Rate today&apos;s match and it will live here — stars, your player, your card.</p>
    <button onClick={()=>setView("today")} className="mt-5 min-h-14 w-full rounded-full bg-amber font-bold text-ink">Rate today&apos;s match →</button></div>
   :<div className="mt-6 grid gap-3">{entries.map(e=>{const m=allMatches.find(x=>x.slug===e.slug)||matches.find(x=>x.slug===e.slug);if(!m)return null;
     return(<button key={e.slug} onClick={()=>pick(m)} className="rounded-3xl border border-line bg-white p-5 text-left">
      <span className="flex items-start justify-between gap-3"><span className="font-display text-2xl font-semibold">{matchTitle(m)}</span>{e.player&&<PlayerAvatar name={e.player} size="md"/>}</span>
      <span className="mt-1 block text-xl text-amber">{"★".repeat(Math.floor(e.stars))}{e.stars%1?"½":""} <span className="text-sm text-ink-soft">{e.stars.toFixed(1)}</span></span>
      <span className="mt-2 block text-sm text-ink-soft">{e.player?`★ ${e.player} · `:""}{e.how} · {m.ground}{e.review?` · “${e.review}”`:""}</span>
      <span className="mt-3 block text-sm font-bold underline">Edit / share card</span></button>)})}</div>}
   <a href="/profile" className="mt-6 flex min-h-14 items-center justify-center rounded-full border border-line bg-white font-semibold">Profile, badges & Wrapped →</a>
  </>}
  <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
   <div className="mx-auto flex max-w-3xl px-2">{navBtn("today","Today","◎")}{navBtn("rate","Rate","★")}{navBtn("diary","Diary","▦")}<a href="/profile" className="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold text-ink-soft"><span className="flex h-7 w-12 items-center justify-center rounded-full text-base">◉</span>Profile</a></div>
  </nav>
 </div>)}
