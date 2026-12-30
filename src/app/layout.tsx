import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
const fraunces=Fraunces({subsets:["latin"],variable:"--font-fraunces",weight:["500","600"],display:"swap"});
const inter=Inter({subsets:["latin"],variable:"--font-inter",display:"swap"});
const url="https://cricketdiary.vercel.app";
export const viewport:Viewport={themeColor:"#0A2E23",width:"device-width",initialScale:1};
export const metadata:Metadata={
 metadataBase:new URL(url),
 title:{default:"Cricket Diary — Every match you watch. Rated. Remembered.",template:"%s · Cricket Diary"},
 description:"The diary for cricket fans. Log every BBL, league and international match you watch, rate it, pick your player of the match, collect grounds and share your rating card.",
 keywords:["cricket diary","rate cricket matches","BBL ratings","cricket fan diary","match rating","season wrapped"],
 alternates:{canonical:"/"},
 icons:{icon:[{url:"/favicon.svg",type:"image/svg+xml"},{url:"/icon",sizes:"512x512",type:"image/png"}],apple:"/apple-icon"},
 openGraph:{title:"Cricket Diary",description:"Every match you watch. Rated. Remembered.",url,siteName:"Cricket Diary",type:"website",images:[{url:"/opengraph-image",width:1200,height:630,alt:"Cricket Diary — rate every match you watch"}]},
 twitter:{card:"summary_large_image",title:"Cricket Diary",description:"Every match you watch. Rated. Remembered.",images:["/opengraph-image"]},
 robots:{index:true,follow:true},
};
export default function RootLayout({children}:{children:React.ReactNode}){
 const ld={"@context":"https://schema.org","@type":"WebApplication",name:"Cricket Diary",url,applicationCategory:"SportsApplication",operatingSystem:"Web",offers:{"@type":"Offer",price:"0",priceCurrency:"USD"}};
 return(<html lang="en" className={`${fraunces.variable} ${inter.variable}`}><body><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld)}}/>{children}</body></html>)}
