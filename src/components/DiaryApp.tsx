"use client";
import { useEffect, useMemo, useState } from "react";
import { matches, matchTitle, type Match } from "@/lib/matches";
import { supabase } from "@/lib/supabase";
type Entry={slug:string;stars:number;player:string;how:string;at:string};
const KEY="cricket-diary-entries-v1", NAME="cricket-diary-name";
export default function DiaryApp({initial}:{initial?:string}){
 const [entries,setEntries]=useState<Entry[]>([]);const [name,setName]=useState("");const [email,setEmail]=useState("");
 const [selected,setSelected]=useState<Match>(matches.find(m=>m.slug===initial)||matches[1]);
 const [stars,setStars]=useState(0);const [player,setPlayer]=useState("");const [how,setHow]=useState("TV");const [msg,setMsg]=useState("");
 const [filter,setFilter]=useState("All");const [community,setCommunity]=useState<Record<string,{avg:number;n:number;real:boolean}>>({});const [userEmail,setUserEmail]=useState("");const [synced,setSynced]=useState(false);
 useEffect(()=>{try{setEntries(JSON.parse(localStorage.getItem(KEY)||"[]"));setName(localStorage.getItem(NAME)||"")}catch{}},[]);
 const loadCommunity=async()=>{if(!supabase)return;const {data,error}=await supabase.from("ratings").select("match_slug,stars");if(error||!data)return;const g:Record<string,{avg:number;n:number;real:boolean}>={};data.forEach((r:any)=>{const c=g[r.match_slug]||{avg:0,n:0,real:true};c.avg=(c.avg*c.n+Number(r.stars))/(c.n+1);c.n++;g[r.match_slug]=c});setCommunity(g)};
 const syncUser=async(user:any)=>{if(!supabase||!user)return;setUserEmail(user.email||"");
  const username=(user.email||"fan").split("@")[0].replace(/[^a-z0-9_]/gi,"").toLowerCase()+"_"+user.id.slice(0,6);
  await supabase.from("profiles").upsert({id:user.id,username,display_name:user.email?.split("@")[0]||"Cricket fan"},{onConflict:"id",ignoreDuplicates:true});
  let local:Entry[]=[];try{local=JSON.parse(localStorage.getItem(KEY)||"[]")}catch{}
  if(local.length)await supabase.from("ratings").upsert(local.map(e=>({user_id:user.id,match_slug:e.slug,stars:e.stars,player_of_my_match:e.player,watched_how:e.how})),{onConflict:"user_id,match_slug"});
  const {data,error}=await supabase.from("ratings").select("match_slug,stars,player_of_my_match,watched_how,created_at").eq("user_id",user.id);
  if(!error&&data){const remote:Entry[]=data.map((r:any)=>({slug:r.match_slug,stars:Number(r.stars),player:r.player_of_my_match||"",how:r.watched_how||"TV",at:r.created_at}));const merged=[...remote,...local.filter(e=>!remote.some(r=>r.slug===e.slug))];save(merged);setSynced(true);setMsg("Signed in — diary synced to your account.")}
  loadCommunity();};
 useEffect(()=>{if(!supabase)return;loadCommunity();supabase.auth.getSession().then(({data})=>{if(data.session?.user)syncUser(data.session.user)});
  const {data:sub}=supabase.auth.onAuthStateChange((_e,session)=>{if(session?.user)syncUser(session.user);else{setUserEmail("");setSynced(false)}});return()=>sub.subscription.unsubscribe()},[]);
 const save=(next:Entry[])=>{setEntries(next);localStorage.setItem(KEY,JSON.stringify(next))};
 const rate=async()=>{if(!stars){setMsg("Tap stars first.");return}const e={slug:selected.slug,stars,player,how,at:new Date().toISOString()};save([e,...entries.filter(x=>x.slug!==selected.slug)]);setMsg(supabase?(userEmail?"Saved and syncing to your account.":"Saved on this device. Sign in below to sync it to your account."):"Saved — real diary on this device.");
  if(supabase){const {data}=await supabase.auth.getUser();if(data.user){const {error}=await supabase.from("ratings").upsert({user_id:data.user.id,match_slug:selected.slug,stars,player_of_my_match:player,watched_how:how},{onConflict:"user_id,match_slug"});if(error)setMsg("Saved on this device. Account sync is waiting for the database schema.");else{setSynced(true);loadCommunity()}}}};
 const share=async()=>{const text=`${matchTitle(selected)} — my rating ${stars||"★"}/5 on Cricket Diary. Rate yours: https://cricketdiary.vercel.app/matches/${selected.slug}`;
  // canvas card
  const c=document.createElement("canvas");c.width=1080;c.height=1350;const x=c.getContext("2d")!;x.fillStyle="#0A2E23";x.fillRect(0,0,1080,1350);x.fillStyle="#FAF6EE";x.beginPath();x.roundRect(70,70,940,1210,48);x.fill();x.textAlign="center";x.fillStyle="#0A2E23";x.font="700 44px Georgia";x.fillText("CRICKET DIARY",540,190);x.font="700 92px Georgia";x.fillText(matchTitle(selected),540,350);x.font="40px Arial";x.fillStyle="#3D554B";x.fillText(`${selected.competition} · ${selected.ground}`,540,430);x.font="120px Arial";x.fillStyle="#E9A13B";x.fillText("★".repeat(stars||5),540,620);x.fillStyle="#0A2E23";x.font="700 56px Georgia";x.fillText(`My rating: ${stars||5}.0 / 5`,540,730);x.font="42px Arial";x.fillText(player?`Player of my match: ${player}`:"Rate yours →",540,850);x.font="34px Arial";x.fillStyle="#3D554B";x.fillText("cricketdiary.vercel.app",540,1160);
  const blob=await new Promise<Blob|null>(r=>c.toBlob(r,"image/png"));if(!blob)return;const file=new File([blob],"cricket-diary-card.png",{type:"image/png"});
  if(navigator.canShare?.({files:[file]})){await navigator.share({title:"Cricket Diary",text,files:[file]})}else{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="cricket-diary-card.png";a.click();setMsg("Share card downloaded — post it anywhere.")}};
 const signIn=async()=>{if(!email.includes("@")){setMsg("Enter your email first.");return}if(!supabase){setMsg("Accounts are not configured yet.");return}const {error}=await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+"/app"}});setMsg(error?error.message:"Magic link sent — check email.")};
 const shown=matches.filter(m=>filter==="All"||m.competition===filter);
 const avg=entries.length?(entries.reduce((a,e)=>a+e.stars,0)/entries.length).toFixed(1):"—";
 const taste=entries.length>=3?(Number(avg)>=4.3?"Thriller hunter":Number(avg)<=3.2?"Harsh critic":"Balanced watcher"):"New fan";
 const comm=community[selected.slug]||{avg:selected.demoAverage,n:selected.demoRatings,real:false};
 return(<div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
  <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold tracking-[0.18em] text-ink-soft">YOUR DIARY {userEmail?(synced?"· SYNCED":"· SIGNED IN"):supabase?"· SAVES ON THIS DEVICE UNTIL YOU SIGN IN":"· DEMO MODE — SAVES ON THIS DEVICE"}</p><h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Rate the match.<br/>Keep the memory.</h1></div>
  <div className="flex gap-3 text-center">{[[entries.length,"logged"],[avg,"avg rating"],[taste,"taste"]].map(([v,l])=><div key={l} className="rounded-2xl border border-line bg-white px-4 py-3"><p className="font-display text-xl font-semibold">{v}</p><p className="text-xs text-ink-soft">{l}</p></div>)}</div></div>

  <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_420px]">
   <section aria-label="Matches"><div className="flex gap-2 overflow-x-auto pb-2">{["All",...new Set(matches.map(m=>m.competition))].map(f=><button key={f} onClick={()=>setFilter(f)} className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${filter===f?"bg-ink text-paper":"border border-line bg-white"}`}>{f}</button>)}</div>
   <div className="mt-4 grid gap-3 sm:grid-cols-2">{shown.map(m=>{const e=entries.find(x=>x.slug===m.slug);return(<button key={m.slug} onClick={()=>{setSelected(m);setStars(e?.stars||0);setPlayer(e?.player||"")}} className={`min-h-28 rounded-3xl border p-5 text-left ${selected.slug===m.slug?"border-ink bg-ink text-paper":"border-line bg-white"}`}>
    <p className={`text-xs font-semibold ${selected.slug===m.slug?"text-paper/60":"text-ink-soft"}`}>{new Date(m.startsAt).toLocaleDateString("en-GB",{day:"numeric",month:"short"})} · {m.format} · {m.ground}</p>
    <p className="mt-2 font-display text-2xl font-semibold">{matchTitle(m)}</p><p className={`mt-1 text-sm ${selected.slug===m.slug?"text-paper/70":"text-ink-soft"}`}>{m.teamA} v {m.teamB}</p>
    {e&&<p className="mt-2 text-amber">{"★".repeat(e.stars)} <span className="text-xs">in your diary</span></p>}</button>)})}</div></section>

   <aside className="h-fit rounded-[32px] border border-ink/10 bg-white p-6 shadow-[0_24px_48px_-24px_rgba(10,46,35,0.35)] lg:sticky lg:top-24">
    <p className="text-xs font-semibold tracking-[0.18em] text-ink-soft">{selected.competition.toUpperCase()}</p>
    <h2 className="mt-2 font-display text-4xl font-semibold">{matchTitle(selected)}</h2>
    <p className="mt-2 text-sm text-ink-soft">{selected.ground}, {selected.city} · {new Date(selected.startsAt).toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"})} UTC · <a className="underline" href={selected.source} target="_blank" rel="noreferrer">fixture source</a></p>
    <div className="mt-6 flex" role="radiogroup" aria-label="Your rating">{[1,2,3,4,5].map(s=><button key={s} role="radio" aria-checked={stars===s} aria-label={`${s} stars`} onClick={()=>setStars(s)} className={`flex min-h-14 flex-1 items-center justify-center text-5xl ${s<=stars?"star-pop text-amber":"text-[#cfc4a8]"}`}>★</button>)}</div>
    <p className="text-sm text-ink-soft">Community {comm.avg.toFixed(1)} from {comm.n} ratings {comm.real?"":"(demo seed — labelled, replaced by real ratings)"}</p>
    <label className="mt-5 block text-sm font-semibold">Player of my match<input value={player} onChange={e=>setPlayer(e.target.value)} placeholder="Who owned it for you?" className="mt-2 min-h-12 w-full rounded-2xl border border-line px-4 font-normal"/></label>
    <label className="mt-4 block text-sm font-semibold">Watched how<select value={how} onChange={e=>setHow(e.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-line bg-white px-4 font-normal"><option>TV</option><option>At the ground</option><option>Phone</option><option>Highlights</option></select></label>
    <button onClick={rate} className="mt-6 min-h-14 w-full rounded-full bg-amber font-semibold text-ink">Save to diary</button>
    <button onClick={share} className="mt-3 min-h-14 w-full rounded-full bg-ink font-semibold text-paper">Share rating card</button>
    {msg&&<p className="mt-4 rounded-2xl bg-paper p-4 text-sm" role="status">{msg}</p>}
    <div className="mt-6 border-t border-line pt-5"><p className="text-sm font-semibold">Profile</p>
    {supabase?(userEmail?<div className="mt-3 flex items-center justify-between gap-2"><span className="min-w-0 truncate text-sm">{userEmail}{synced?" · synced":""}</span><button onClick={async()=>{await supabase?.auth.signOut();setMsg("Signed out. Diary stays on this device.")}} className="min-h-12 shrink-0 rounded-full border border-ink px-4 font-semibold">Sign out</button></div>:<div className="mt-3"><div className="flex gap-2"><input value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="Email for magic link" className="min-h-12 min-w-0 flex-1 rounded-full border border-line px-4"/><button onClick={signIn} className="min-h-12 shrink-0 rounded-full border border-ink px-4 font-semibold">Email me a sign-in link</button></div><p className="mt-2 text-xs text-ink-soft">No password. We email you a magic link; your local diary merges into your account.</p></div>)
    :<div className="mt-3 flex gap-2"><input value={name} onChange={e=>{setName(e.target.value);localStorage.setItem(NAME,e.target.value)}} placeholder="Display name (demo)" className="min-h-12 min-w-0 flex-1 rounded-full border border-line px-4"/><span className="flex items-center text-sm text-ink-soft">{name||"Guest fan"}</span></div>}</div>
   </aside>
  </div>
  <section className="mt-12"><h2 className="font-display text-3xl font-semibold">My diary</h2>{entries.length===0?<p className="mt-4 text-ink-soft">Nothing logged yet. Pick a match above and tap stars — that is the whole ritual.</p>:
  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{entries.map(e=>{const m=matches.find(x=>x.slug===e.slug)!;return(<article key={e.slug} className="rounded-3xl border border-line bg-white p-5"><p className="font-display text-2xl font-semibold">{matchTitle(m)}</p><p className="text-amber text-xl">{"★".repeat(e.stars)}</p><p className="mt-2 text-sm text-ink-soft">{e.player?`Player of my match: ${e.player} · `:""}{e.how} · {m.ground}</p><a className="mt-3 inline-block text-sm font-semibold underline" href={`/matches/${m.slug}`}>Match page</a></article>)})}</div>}</section>
 </div>)}
