import type { Metadata } from "next";import Header from "@/components/Header";import DiaryApp from "@/components/DiaryApp";
export const metadata:Metadata={title:"Open your diary",description:"Browse upcoming cricket matches, rate what you watch, build your diary and share your rating card.",alternates:{canonical:"/app"}};
export default function Page(){return(<main><Header/><DiaryApp/></main>)}
