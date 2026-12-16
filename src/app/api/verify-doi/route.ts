import { NextRequest, NextResponse } from "next/server";
import { lookupOpenAlexByDoi, normalizeDoi } from "@/lib/openalex";

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("doi") || "";
  const doi = normalizeDoi(raw);

  if (!doi || !doi.includes("/")) {
    return NextResponse.json({ error: "Enter a valid DOI." }, { status: 400 });
  }

  try {
    const work = await lookupOpenAlexByDoi(doi);

    if (!work) {
      return NextResponse.json({
        verified: false,
        doi,
        error: "No matching scholarly work was found for this DOI."
      }, { status: 404 });
    }

    return NextResponse.json({
      verified: true,
      doi,
      integrity: work.pulled
        ? (work.retracted ? "retracted" : "pulled")
        : "no_pulled_status",
      work
    });
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : "DOI verification failed."
    }, { status: 502 });
  }
}
