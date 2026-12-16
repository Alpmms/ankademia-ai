import { NextRequest, NextResponse } from "next/server";
import { searchOpenAlex } from "@/lib/openalex";

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get("q")?.trim();
  if (!query) return NextResponse.json({ results: [] });
  try {
    const results = await searchOpenAlex(query, 10);
    return NextResponse.json({ results });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Search failed", results: [] }, { status: 502 });
  }
}
