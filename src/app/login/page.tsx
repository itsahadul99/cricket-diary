import type { Metadata } from "next";import Header from "@/components/Header";import AuthPanel from "@/components/AuthPanel";
export const metadata:Metadata={title:"Sign in or create account",description:"Create your free Cricket Diary account with an email magic link. No password.",alternates:{canonical:"/login"}};
export default function Page(){return(<main><Header/><section className="mx-auto max-w-xl px-5 py-12 sm:px-8">
 <p className="text-xs font-semibold tracking-[0.18em] text-ink-soft">CRICKET DIARY ACCOUNT</p>
 <h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">Your season,<br/>saved everywhere.</h1>
 <p className="mt-4 leading-relaxed text-ink-soft">Rate daily league and international matches, pick your player of the match from real squads, and keep streaks, badges and Wrapped in one diary.</p>
 <div className="mt-8"><AuthPanel/></div></section></main>)}
