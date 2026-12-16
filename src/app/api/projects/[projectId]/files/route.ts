import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { canParseAcademicFile, parseAcademicFile } from "@/lib/document-parser";

export const runtime = "nodejs";

function sanitizeFileName(name: string) {
  return name
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(-180) || "file";
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Persistence is not configured." }, { status: 503 });
  const { projectId } = await params;
  const supabase = await createClient();

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id,title,description,status")
    .eq("id", projectId)
    .single();

  if (projectError || !project) return NextResponse.json({ error: "Project not found or access denied." }, { status: 403 });

  const { data, error } = await supabase
    .from("documents")
    .select("id,project_id,original_name,mime_type,size_bytes,parse_status,source_type,title,doi,source_url,metadata,created_at")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 403 });
  return NextResponse.json({ project, documents: data || [] });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Persistence is not configured." }, { status: 503 });
  const { projectId } = await params;
  const supabase = await createClient();

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id")
    .eq("id", projectId)
    .single();

  if (projectError || !project) {
    return NextResponse.json({ error: "Project not found or access denied." }, { status: 403 });
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file supplied." }, { status: 400 });
  if (!canParseAcademicFile(file.name)) {
    return NextResponse.json({ error: "Supported in Phase 1: PDF, DOCX, XLS/XLSX, CSV, TXT, MD." }, { status: 415 });
  }

  const directUploadLimit = 50 * 1024 * 1024;
  if (file.size > directUploadLimit) {
    return NextResponse.json({
      error: "Direct upload limit is 50 MB in Phase 1. Larger files will use resumable upload and background ingestion."
    }, { status: 413 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const sha256 = createHash("sha256").update(bytes).digest("hex");

  const { data: duplicate } = await supabase
    .from("documents")
    .select("id,original_name,mime_type,size_bytes,parse_status,source_type,created_at")
    .eq("project_id", projectId)
    .eq("source_type", "upload")
    .eq("sha256", sha256)
    .maybeSingle();

  if (duplicate) {
    return NextResponse.json({
      document: duplicate,
      duplicate: true,
      warning: "This exact file already exists in the project."
    }, { status: 200 });
  }

  const cleanName = sanitizeFileName(file.name);
  const objectPath = `${projectId}/${auth.user.id}/${crypto.randomUUID()}-${cleanName}`;

  const { error: storageError } = await supabase.storage
    .from("project-files")
    .upload(objectPath, file, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
      cacheControl: "3600"
    });

  if (storageError) return NextResponse.json({ error: storageError.message }, { status: 403 });

  const { data: document, error: documentError } = await supabase
    .from("documents")
    .insert({
      project_id: projectId,
      uploaded_by: auth.user.id,
      storage_path: objectPath,
      original_name: file.name,
      mime_type: file.type || null,
      size_bytes: file.size,
      sha256,
      parse_status: "processing",
      source_type: "upload"
    })
    .select("id,original_name,mime_type,size_bytes,parse_status,source_type,created_at")
    .single();

  if (documentError) {
    await supabase.storage.from("project-files").remove([objectPath]);
    return NextResponse.json({ error: documentError.message }, { status: 400 });
  }

  try {
    const parsed = await parseAcademicFile(file);
    const admin = createAdminClient();

    if (admin && parsed.chunks.length) {
      const rows = parsed.chunks.map((chunk, index) => ({
        document_id: document.id,
        chunk_index: index,
        text_content: chunk.text,
        locator: chunk.locator
      }));

      for (let i = 0; i < rows.length; i += 200) {
        const { error: chunkError } = await admin
          .from("document_chunks")
          .insert(rows.slice(i, i + 200));
        if (chunkError) throw chunkError;
      }

      const { error: statusError } = await admin
        .from("documents")
        .update({
          parse_status: "ready",
          metadata: { extracted_characters: parsed.text.length, chunks: parsed.chunks.length }
        })
        .eq("id", document.id);
      if (statusError) throw statusError;
    } else {
      await supabase
        .from("documents")
        .update({
          parse_status: "queued",
          metadata: { extracted_characters: parsed.text.length, chunks: parsed.chunks.length, needs_worker: true }
        })
        .eq("id", document.id);
    }

    return NextResponse.json({
      document: {
        ...document,
        parse_status: admin ? "ready" : "queued"
      },
      text: parsed.text,
      chunks: parsed.chunks.length,
      persistedChunks: Boolean(admin)
    }, { status: 201 });
  } catch (error) {
    const admin = createAdminClient();
    if (admin) {
      await admin.from("documents").update({
        parse_status: "failed",
        metadata: { parse_error: error instanceof Error ? error.message : "Unknown parse error" }
      }).eq("id", document.id);
    }

    return NextResponse.json({
      document: { ...document, parse_status: "failed" },
      warning: error instanceof Error ? error.message : "File stored, but parsing failed."
    }, { status: 201 });
  }
}
