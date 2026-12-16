import { NextResponse, type NextRequest } from "next/server";
import * as XLSX from "xlsx";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

function fileSafe(value: string) {
  return value.replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/-+/g, "-").slice(0,80) || "ankademia-project";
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
    .select("id,title")
    .eq("id", projectId)
    .single();

  if (projectError || !project) {
    return NextResponse.json({ error: "Project not found or access denied." }, { status: 403 });
  }

  const { data: documents, error } = await supabase
    .from("documents")
    .select("original_name,title,source_type,parse_status,doi,source_url,metadata,created_at")
    .eq("project_id", projectId)
    .order("created_at", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 403 });

  const rows = (documents || []).map(document => {
    const metadata = (document.metadata || {}) as Record<string, unknown>;
    const authors = Array.isArray(metadata.authors)
      ? metadata.authors.filter((author): author is string => typeof author === "string").join("; ")
      : "";

    return {
      Title: document.title || document.original_name,
      Authors: authors,
      Year: typeof metadata.year === "number" ? metadata.year : "",
      Journal: typeof metadata.journal === "string" ? metadata.journal : "",
      Type: document.source_type,
      "Evidence status": document.parse_status,
      DOI: document.doi || "",
      "Source URL": document.source_url || "",
      "Open access": typeof metadata.open_access === "boolean" ? (metadata.open_access ? "Yes" : "No") : "",
      Retracted: metadata.is_retracted === true ? "Yes" : "No",
      Pulled: metadata.is_pulled === true ? "Yes" : "No",
      "Integrity notice": Array.isArray(metadata.pull_notices)
        ? metadata.pull_notices
            .map((notice: any) => [notice.type, notice.title].filter(Boolean).join(": "))
            .filter(Boolean)
            .join(" | ")
        : "",
      "Added at": document.created_at
    };
  });

  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(rows.length ? rows : [{ Notice: "No sources in this project yet." }]);
  worksheet["!cols"] = [
    { wch: 48 }, { wch: 36 }, { wch: 10 }, { wch: 28 }, { wch: 14 },
    { wch: 18 }, { wch: 28 }, { wch: 50 }, { wch: 14 }, { wch: 12 },
    { wch: 12 }, { wch: 44 }, { wch: 24 }
  ];
  XLSX.utils.book_append_sheet(workbook, worksheet, "Literature Matrix");

  const output = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  const filename = `${fileSafe(project.title)}-literature-matrix.xlsx`;

  return new Response(new Uint8Array(output), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store"
    }
  });
}
