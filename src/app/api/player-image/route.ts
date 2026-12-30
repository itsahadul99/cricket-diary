import {NextRequest,NextResponse} from "next/server";import {resolvePlayerImage} from "@/lib/player-image";
export async function GET(req:NextRequest){const name=req.nextUrl.searchParams.get("name")||"";const image=await resolvePlayerImage(name);
 return NextResponse.json({image},{headers:{"Cache-Control":"public, s-maxage=604800, stale-while-revalidate=86400"}})}
