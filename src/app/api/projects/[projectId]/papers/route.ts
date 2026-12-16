import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Persistence is not configured." }, { status: 503 });
  }

  const { projectId } = await params;
  const body = await request.json();

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const title = String(body.title || "").trim();
  const abstract = typeof body.abstract === "string" ? body.abstract.trim() : "";
  const doi = typeof body.doi === "string" ? body.doi.trim().toLowerCase() : "";
  const openAlexId = typeof body.id === "string" ? body.id.trim() : "";

  if (!title) return NextResponse.json({ error: "Paper title is required." }, { status: 400 });

  if (doi || openAlexId) {
    let duplicateQuery = supabase
      .from("documents")
      .select("id,title,doi,source_url,parse_status,source_type,metadata,created_at")
      .eq("project_id", projectId)
      .eq("source_type", "paper");

    if (doi) {
      duplicateQuery = duplicateQuery.eq("doi", doi);
    } else {
      duplicateQuery = duplicateQuery.contains("metadata", { openalex_id: openAlexId });
    }

    const { data: duplicate } = await duplicateQuery.maybeSingle();

    if (duplicate) {
      return NextResponse.json({
        document: duplicate,
        duplicate: true,
        warning: "This scholarly work is already in the project."
      });
    }
  }

  const { data, error } = await supabase
    .from("documents")
    .insert({
      project_id: projectId,
      uploaded_by: auth.user.id,
      original_name: title,
      title,
      source_type: "paper",
      parse_status: abstract ? "ready" : "metadata_only",
      doi: doi || null,
      source_url: body.url || null,
      metadata: {
        authors: Array.isArray(body.authors) ? body.authors : [],
        year: body.year || null,
        journal: body.journal || null,
        abstract: abstract || null,
        open_access: Boolean(body.openAccess),
        openalex_id: openAlexId || null,
        is_retracted: Boolean(body.retracted),
        is_pulled: Boolean(body.pulled),
        pull_notices: Array.isArray(body.pullNotices) ? body.pullNotices : []
      }
    })
    .select("id,title,doi,source_url,parse_status,source_type,metadata,created_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 403 });

  let warning: string | undefined;

  if (abstract) {
    const admin = createAdminClient();

    if (admin) {
      const { error: chunkError } = await admin
        .from("document_chunks")
        .insert({
          document_id: data.id,
          chunk_index: 0,
          text_content: abstract,
          locator: { kind: "abstract", source: "OpenAlex" }
        });

      if (chunkError) {
        warning = "Paper metadata was saved, but the abstract could not be added to the evidence index.";
      }
    } else {
      warning = "Paper metadata was saved. Configure the server-side ingestion credential to index abstracts.";
    }
  }

  return NextResponse.json({ document: data, warning }, { status: 201 });
}
