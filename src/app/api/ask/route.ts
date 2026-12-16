import { NextRequest, NextResponse } from "next/server";
import { buildExtractiveAnswer, retrieveEvidence } from "@/lib/retrieval";
import type { AcademicSource } from "@/lib/types";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const question = String(body.question || "").trim();
  const sources: AcademicSource[] = Array.isArray(body.sources) ? body.sources : [];
  if (!question) return NextResponse.json({ error: "Question required" }, { status: 400 });

  const evidence = retrieveEvidence(question, sources, 6);
  const answer = buildExtractiveAnswer(question, evidence);
  return NextResponse.json({ answer, evidence, mode: "extractive" });
}
