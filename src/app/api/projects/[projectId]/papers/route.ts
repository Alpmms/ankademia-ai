import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Persistence is not configured." }, { status: 503 });
  const { projectId } = await params;
  const body = await request.json();

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const title = String(body.title || "").trim();
  if (!title) return NextResponse.json({ error: "Paper title is required." }, { status: 400 });

  const { data, error } = await supabase
    .from("documents")
    .insert({
      project_id: projectId,
      uploaded_by: auth.user.id,
      original_name: title,
      title,
      source_type: "paper",
      parse_status: body.abstract ? "ready" : "metadata_only",
      doi: body.doi || null,
      source_url: body.url || null,
      metadata: {
        authors: Array.isArray(body.authors) ? body.authors : [],
        year: body.year || null,
        journal: body.journal || null,
        abstract: body.abstract || null,
        open_access: Boolean(body.openAccess),
        openalex_id: body.id || null
      }
    })
    .select("id,title,doi,source_url,parse_status,source_type,metadata,created_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 403 });
  return NextResponse.json({ document: data }, { status: 201 });
}
