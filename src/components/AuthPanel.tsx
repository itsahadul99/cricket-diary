"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
export default function AuthPanel({compact=false}:{compact?:boolean}){
 const [email,setEmail]=useState("");const [user,setUser]=useState<any>(null);const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);
 useEffect(()=>{if(!supabase)return;supabase.auth.getSession().then(({data})=>setUser(data.session?.user??null));
  const {data:sub}=supabase.auth.onAuthStateChange((_e,s)=>setUser(s?.user??null));return()=>sub.subscription.unsubscribe()},[]);
 const magic=async()=>{if(!supabase){setMsg("Accounts are not configured yet.");return}
  if(!email.includes("@")){setMsg("Enter a valid email.");return}setBusy(true);
  const {error}=await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+"/profile",shouldCreateUser:true}});
  setBusy(false);setMsg(error?error.message:"Check your email — your sign-in link is on its way. New here? That link creates your account.")};
 const google=async()=>{if(!supabase)return;const {error}=await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+"/profile"}});
  if(error)setMsg("Google sign-in is not enabled yet in Supabase. Use the email link — it works the same.")};
 if(user)return(<div className="rounded-3xl border border-line bg-white p-5">
   <p className="text-xs font-semibold tracking-[0.16em] text-ink-soft">SIGNED IN</p>
   <p className="mt-2 truncate font-semibold">{user.email}</p>
   <div className="mt-4 flex flex-wrap gap-2"><a href="/profile" className="inline-flex min-h-12 items-center rounded-full bg-ink px-5 font-semibold text-paper">My profile & diary</a>
   <button onClick={async()=>{await supabase?.auth.signOut();setMsg("Signed out.")}} className="min-h-12 rounded-full border border-ink px-5 font-semibold">Sign out</button></div>
   {msg&&<p className="mt-3 text-sm text-ink-soft" role="status">{msg}</p>}</div>);
 return(<div className="rounded-3xl border border-line bg-white p-5">
  <p className="font-display text-2xl font-semibold">{compact?"Save your diary":"Create your free account"}</p>
  <p className="mt-2 text-sm leading-relaxed text-ink-soft">No password to remember. Email link signs you in and creates your account if you are new. Your ratings, player picks and streak sync across devices.</p>
  <label className="mt-4 block text-sm font-semibold">Email
   <input value={email} onChange={e=>setEmail(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")magic()}} type="email" autoComplete="email" placeholder="you@example.com" className="mt-2 min-h-12 w-full rounded-2xl border border-line px-4 font-normal"/></label>
  <button disabled={busy} onClick={magic} className="mt-3 min-h-12 w-full rounded-full bg-amber font-semibold text-ink disabled:opacity-60">{busy?"Sending…":"Email me a sign-in link"}</button>
  <button onClick={google} className="mt-2 min-h-12 w-full rounded-full border border-ink font-semibold">Continue with Google</button>
  {msg&&<p className="mt-3 rounded-2xl bg-paper p-3 text-sm" role="status">{msg}</p>}
 </div>)}
