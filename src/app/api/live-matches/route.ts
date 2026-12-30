import { NextResponse } from "next/server";
import { getLiveMatches } from "@/lib/cricketdata";
export const revalidate = 1800;
export async function GET() {
  const data = await getLiveMatches();
  return NextResponse.json(data, { headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" } });
}
