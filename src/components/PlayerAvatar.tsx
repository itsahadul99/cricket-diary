"use client";import {useEffect,useState} from "react";
type Img={url:string;credit:string;license:string;source:string};
const cache=new Map<string,Img|null>();
export const initials=(n:string)=>n.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join("").toUpperCase()||"CD";
export function usePlayerImage(name:string){const [img,setImg]=useState<Img|null>(cache.get(name)||null);
 useEffect(()=>{if(!name)return;if(cache.has(name)){setImg(cache.get(name)||null);return}let live=true;
  fetch(`/api/player-image?name=${encodeURIComponent(name)}`).then(r=>r.json()).then(j=>{cache.set(name,j.image||null);if(live)setImg(j.image||null)}).catch(()=>{cache.set(name,null)});
  return()=>{live=false}},[name]);return img}
export default function PlayerAvatar({name,size="md",showCredit=false}:{name:string;size?:"sm"|"md"|"lg"|"xl";showCredit?:boolean}){
 const img=usePlayerImage(name);const cls={sm:"h-11 w-11 text-xs",md:"h-14 w-14 text-sm",lg:"h-24 w-24 text-2xl",xl:"h-full w-full text-5xl"}[size];
 return(<span className="inline-flex shrink-0 flex-col items-center gap-1">
  <span className={`${cls} relative flex items-center justify-center overflow-hidden rounded-full bg-ink font-display font-bold text-paper ring-2 ring-white`} aria-label={name}>
   {img?<img src={img.url} alt={name} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top"/>:initials(name)}
  </span>
  {showCredit&&img&&<a href={img.source} target="_blank" rel="noreferrer" className="max-w-28 text-center text-[10px] leading-tight text-ink-soft underline">Photo: {img.credit} · {img.license}</a>}
 </span>)}
