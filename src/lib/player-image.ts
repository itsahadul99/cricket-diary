export type PlayerImage={url:string;credit:string;license:string;source:string;title:string}|null;
const strip=(s="")=>s.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
export async function resolvePlayerImage(name:string):Promise<PlayerImage>{
 const q=name.trim(); if(!q||q.length>80)return null;
 const headers={"User-Agent":"CricketDiary/1.0 (https://cricketdiary.vercel.app; fan diary)"};
 try{
  const u=new URL("https://en.wikipedia.org/w/api.php");
  u.search=new URLSearchParams({action:"query",format:"json",generator:"search",gsrsearch:`${q} cricketer`,gsrlimit:"3",prop:"pageimages",piprop:"thumbnail|name",pithumbsize:"800"}).toString();
  const r=await fetch(u,{headers,next:{revalidate:604800}}); if(!r.ok)return null;
  const j:any=await r.json(); const pages=Object.values(j?.query?.pages||{}) as any[];
  const page=pages.find(p=>p.title?.toLowerCase()===q.toLowerCase()&&p.thumbnail?.source)||pages.find(p=>p.thumbnail?.source&&p.title?.toLowerCase().includes(q.split(" ").at(-1)!.toLowerCase()));
  if(!page?.pageimage)return null;
  const cu=new URL("https://commons.wikimedia.org/w/api.php");
  cu.search=new URLSearchParams({action:"query",format:"json",titles:`File:${page.pageimage}`,prop:"imageinfo",iiprop:"url|extmetadata",iiurlwidth:"800"}).toString();
  const cr=await fetch(cu,{headers,next:{revalidate:604800}}); if(!cr.ok)return null;
  const cj:any=await cr.json(); const cp=Object.values(cj?.query?.pages||{})[0] as any; const info=cp?.imageinfo?.[0]; const meta=info?.extmetadata||{};
  const license=strip(meta.LicenseShortName?.value||meta.License?.value||"");
  if(!info?.thumburl||!/^(CC|Public domain|PD)/i.test(license))return null;
  const artist=strip(meta.Artist?.value||meta.Credit?.value||"Wikimedia Commons contributor");
  return {url:info.thumburl,credit:artist,license,source:info.descriptionurl||`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(page.pageimage)}`,title:page.title};
 }catch{return null}
}
