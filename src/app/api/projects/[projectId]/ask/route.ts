import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { buildExtractiveAnswer, retrieveEvidence } from "@/lib/retrieval";
import type { AcademicSource, EvidencePassage } from "@/lib/types";

type SearchRow = {
  chunk_id: number;
  document_id: string;
  source_name: string;
  passage: string;
  locator: Record<string, unknown> | null;
  doi: string | null;
  source_url: string | null;
  rank: number;
};

function locatorLabel(locator: Record<string, unknown> | null) {
  if (!locator) return "Indexed passage";
  if (locator.kind === "abstract") return "Abstract";
  if (typeof locator.chunk_index === "number") return `Extracted passage ${locator.chunk_index + 1}`;
  return "Indexed passage";
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Persistence is not configured." }, { status: 503 });
  }

  const { projectId } = await params;
  const body = await request.json();
  const question = String(body.question || "").trim();

  if (!question) return NextResponse.json({ error: "Question required." }, { status: 400 });

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  // Preferred path: database-ranked full-text retrieval. This avoids loading every
  // project chunk into the application process for each question.
  const { data: rankedRows, error: searchError } = await supabase.rpc("search_project_chunks", {
    p_project_id: projectId,
    p_search_text: question,
    p_limit: 30
  });

  if (!searchError && rankedRows?.length) {
    const evidence: EvidencePassage[] = (rankedRows as SearchRow[])
      .slice(0, 8)
      .map(row => ({
        sourceId: row.document_id,
        sourceName: row.source_name,
        passage: row.passage,
        score: Number(row.rank) || 0,
        locator: locatorLabel(row.locator),
        doi: row.doi || undefined,
        url: row.source_url || undefined
      }));

    return NextResponse.json({
      answer: buildExtractiveAnswer(question, evidence),
      evidence,
      mode: "extractive",
      retrieval: "postgres_fts",
      projectId
    });
  }

  // Compatibility/fallback path:
  // - works before migration 003 is applied,
  // - recovers when a natural-language question is too restrictive for FTS,
  // - still preserves project RLS.
  const { data: documents, error: documentsError } = await supabase
    .from("documents")
    .select("id,original_name,title,source_type,doi,source_url,metadata,parse_status")
    .eq("project_id", projectId);

  if (documentsError) return NextResponse.json({ error: documentsError.message }, { status: 403 });

  if (!documents?.length) {
    return NextResponse.json({
      answer: "This project has no sources yet. Upload documents or add scholarly papers first.",
      evidence: [],
      mode: "extractive",
      retrieval: "none"
    });
  }

  const ids = documents.map(document => document.id);
  const { data: chunks, error: chunksError } = await supabase
    .from("document_chunks")
    .select("document_id,chunk_index,text_content,locator")
    .in("document_id", ids)
    .order("document_id")
    .order("chunk_index")
    .limit(3000);

  if (chunksError) return NextResponse.json({ error: chunksError.message }, { status: 403 });

  const chunksByDocument = new Map<string, string[]>();
  for (const chunk of chunks || []) {
    const current = chunksByDocument.get(chunk.document_id) || [];
    current.push(chunk.text_content);
    chunksByDocument.set(chunk.document_id, current);
  }

  const sources: AcademicSource[] = documents.map(document => {
    const metadata = (document.metadata || {}) as Record<string, unknown>;
    const abstract = typeof metadata.abstract === "string" ? metadata.abstract : undefined;
    const chunkText = (chunksByDocument.get(document.id) || []).join("\n\n");

    return {
      id: document.id,
      name: document.title || document.original_name,
      title: document.title || undefined,
      kind: document.source_type === "paper" ? "paper" : "uploaded",
      text: chunkText || abstract,
      abstract,
      doi: document.doi || undefined,
      url: document.source_url || undefined,
      authors: Array.isArray(metadata.authors)
        ? metadata.authors.filter((author): author is string => typeof author === "string")
        : undefined,
      year: typeof metadata.year === "number" ? metadata.year : undefined,
      journal: typeof metadata.journal === "string" ? metadata.journal : undefined,
      parseStatus: document.parse_status,
      persistent: true
    };
  });

  const evidence = retrieveEvidence(question, sources, 8);

  return NextResponse.json({
    answer: buildExtractiveAnswer(question, evidence),
    evidence,
    mode: "extractive",
    retrieval: searchError ? "application_fallback_rpc_unavailable" : "application_fallback_no_fts_match",
    projectId,
    sourceCount: sources.length
  });
}
