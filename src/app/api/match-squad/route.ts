import { NextRequest, NextResponse } from "next/server";
import { getMatchSquad } from "@/lib/cricketdata";
export const revalidate = 86400;
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") || "";
  const data = await getMatchSquad(id);
  return NextResponse.json(data, { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400" } });
}
