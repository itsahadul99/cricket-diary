import type { Metadata } from "next";import Header from "@/components/Header";import ProfileView from "@/components/ProfileView";
export const metadata:Metadata={title:"My profile & diary",description:"Your Cricket Diary profile: ratings, player picks, badges, grounds and taste identity.",alternates:{canonical:"/profile"}};
export default function Page(){return(<main><Header/><ProfileView/></main>)}
