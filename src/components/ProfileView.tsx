"use client";
import { useEffect, useState } from "react";
import { matches, matchTitle } from "@/lib/matches";
import { supabase } from "@/lib/supabase";
import { loadEntries, type Entry } from "./DiaryApp";
import AuthPanel from "./AuthPanel";
import PlayerAvatar,{initials} from "./PlayerAvatar";
export default function ProfileView(){
 const [entries,setEntries]=useState<Entry[]>([]);const [email,setEmail]=useState("");const [synced,setSynced]=useState(false);const [avatar,setAvatar]=useState("");const [userId,setUserId]=useState("");const [avatarMsg,setAvatarMsg]=useState("");const [displayName,setDisplayName]=useState("");
 useEffect(()=>{setEntries(loadEntries());setAvatar(localStorage.getItem("cricket-diary-avatar")||"");
  if(!supabase)return;
  const load=async(user:any)=>{if(!user)return;setEmail(user.email||"");setUserId(user.id);const meta=user.user_metadata||{};setDisplayName(meta.full_name||meta.name||"");const providerAvatar=meta.avatar_url||meta.picture||"";if(providerAvatar&&!localStorage.getItem("cricket-diary-avatar"))setAvatar(providerAvatar);
   const prof=await supabase!.from("profiles").select("display_name,avatar_url").eq("id",user.id).maybeSingle();if(prof.data?.avatar_url)setAvatar(prof.data.avatar_url);if(prof.data?.display_name)setDisplayName(prof.data.display_name);
   const {data,error}=await supabase!.from("ratings").select("match_slug,stars,player_of_my_match,watched_how,review,created_at").eq("user_id",user.id).order("created_at",{ascending:false});
   if(!error&&data){setEntries(data.map((r:any)=>({slug:r.match_slug,stars:Number(r.stars),player:r.player_of_my_match||"",how:r.watched_how||"TV",review:r.review||"",at:r.created_at})));setSynced(true)}};
  supabase.auth.getSession().then(({data})=>load(data.session?.user));
  const {data:sub}=supabase.auth.onAuthStateChange((_e,s)=>{if(s?.user)load(s.user);else{setEmail("");setSynced(false);setEntries(loadEntries())}});
  return()=>sub.subscription.unsubscribe()},[]);
 const uploadAvatar=async(file:File)=>{if(!file.type.startsWith("image/")||file.size>2_000_000){setAvatarMsg("Choose an image under 2 MB.");return}
  const reader=new FileReader();reader.onload=()=>{const url=String(reader.result);setAvatar(url);localStorage.setItem("cricket-diary-avatar",url)};reader.readAsDataURL(file);
  if(supabase&&userId){const ext=file.name.split(".").pop()||"jpg";const path=`${userId}/avatar.${ext}`;
   const up=await supabase.storage.from("avatars").upload(path,file,{upsert:true,contentType:file.type});
   if(up.error){setAvatarMsg("Photo saved on this device. Cloud avatar needs the avatars storage bucket setup (SQL in repo).");return}
   const pub=supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;setAvatar(pub);localStorage.setItem("cricket-diary-avatar",pub);
   await supabase.from("profiles").update({avatar_url:pub}).eq("id",userId);setAvatarMsg("Profile photo saved to your account.")}};
 const avg=entries.length?entries.reduce((a,e)=>a+e.stars,0)/entries.length:0;
 const grounds=new Set(entries.map(e=>matches.find(m=>m.slug===e.slug)?.ground).filter(Boolean));
 const players=entries.map(e=>e.player).filter(Boolean);
 const topPlayer=players.sort((a,b)=>players.filter(x=>x===b).length-players.filter(x=>x===a).length)[0];
 const days=new Set(entries.map(e=>e.at.slice(0,10)));
 const badges=[entries.length>=1&&"First Rating",entries.length>=5&&"Five-Match Fan",entries.length>=10&&"Season Regular",grounds.size>=3&&"Ground Hopper",entries.some(e=>e.stars===5)&&"Five-Star Witness"].filter(Boolean) as string[];
 const taste=entries.length>=3?(avg>=4.3?"Thriller hunter":avg<=3.2?"Harsh critic":"Balanced watcher"):"New fan";
 return(<div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
  <p className="text-xs font-semibold tracking-[0.18em] text-ink-soft">MY PROFILE{email?(synced?" · SYNCED TO ACCOUNT":" · SIGNED IN"):" · GUEST ON THIS DEVICE"}</p>
  <div className="mt-6 overflow-hidden rounded-[32px] bg-ink p-6 text-paper sm:p-8"><div className="flex flex-wrap items-center gap-5">
   <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full bg-amber font-display text-4xl font-bold text-ink ring-4 ring-paper/30 flex items-center justify-center">
    {avatar?<img src={avatar} alt="Your profile" className="absolute inset-0 h-full w-full object-cover"/>:initials(displayName||email||"Guest Fan")}</div>
   <div className="min-w-0 flex-1"><h1 className="truncate font-display text-4xl font-semibold sm:text-5xl">{displayName||(email?email.split("@")[0]:"Guest fan")}</h1>
    <p className="mt-2 text-paper/80">{taste}{topPlayer?` · most-picked player: ${topPlayer}`:""}</p>
    <label className="mt-4 inline-flex min-h-12 cursor-pointer items-center rounded-full bg-paper px-5 font-semibold text-ink">Change profile photo
     <input type="file" accept="image/*" className="sr-only" onChange={e=>{const f=e.target.files?.[0];if(f)uploadAvatar(f)}}/></label>
    {avatarMsg&&<p className="mt-3 text-sm text-paper/80" role="status">{avatarMsg}</p>}</div>
   {topPlayer&&<div className="text-center"><PlayerAvatar name={topPlayer} size="lg" showCredit/><p className="mt-1 text-xs font-bold tracking-widest text-paper/70">MY PLAYER</p></div>}
  </div></div>
  <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
   {[[entries.length,"matches logged"],[entries.length?avg.toFixed(1):"—","avg rating"],[grounds.size,"grounds in diary"],[days.size,"active days"]].map(([v,l])=>
    <div key={l} className="rounded-3xl border border-line bg-white p-5"><p className="font-display text-3xl font-semibold">{v}</p><p className="mt-1 text-sm text-ink-soft">{l}</p></div>)}
  </div>
  {badges.length>0&&<div className="mt-6 flex flex-wrap gap-2">{badges.map(b=><span key={b} className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper">★ {b}</span>)}</div>}
  <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
   <section><h2 className="font-display text-3xl font-semibold">My diary</h2>
    {entries.length===0?<p className="mt-4 text-ink-soft">No ratings yet. <a className="font-semibold underline" href="/app">Rate today&apos;s match</a> and it will live here.</p>
    :<div className="mt-4 grid gap-3">{entries.map(e=>{const m=matches.find(x=>x.slug===e.slug);if(!m)return null;
      return(<article key={e.slug} className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-line bg-white p-5">
       <div className="flex min-w-0 items-center gap-4">{e.player&&<PlayerAvatar name={e.player}/>}<div className="min-w-0"><p className="font-display text-2xl font-semibold">{matchTitle(m)}</p>
       <p className="text-sm text-ink-soft">{m.teamA} v {m.teamB} · {m.ground}{e.player?` · ★ ${e.player}`:""}{e.review?` · “${e.review}”`:""}</p></div></div>
       <p className="text-2xl text-amber">{"★".repeat(Math.floor(e.stars))}{e.stars%1?"½":""} <span className="text-sm text-ink-soft">{e.stars.toFixed(1)}</span></p>
      </article>)})}</div>}
   </section>
   <aside className="h-fit"><AuthPanel/>
    <p className="mt-4 rounded-3xl border border-line bg-white p-5 text-sm leading-relaxed text-ink-soft">
     Season Wrapped unlocks as your diary grows: matches watched, grounds, favourite player, harshest and kindest ratings. Keep logging daily league and international games.
    </p></aside>
  </div>
 </div>)}
