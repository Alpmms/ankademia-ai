import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ projectId: string; documentId: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Persistence is not configured." }, { status: 503 });
  }

  const { projectId, documentId } = await params;
  const supabase = await createClient();

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const [{ data: project }, { data: document, error: documentError }] = await Promise.all([
    supabase.from("projects").select("id,owner_id").eq("id", projectId).single(),
    supabase
      .from("documents")
      .select("id,project_id,uploaded_by,storage_path,original_name")
      .eq("id", documentId)
      .eq("project_id", projectId)
      .single()
  ]);

  if (documentError || !document || !project) {
    return NextResponse.json({ error: "Source not found or access denied." }, { status: 404 });
  }

  const canDelete =
    project.owner_id === auth.user.id ||
    document.uploaded_by === auth.user.id;

  if (!canDelete) {
    return NextResponse.json({
      error: "Only the project owner or the user who added this source can remove it."
    }, { status: 403 });
  }

  if (document.storage_path) {
    const { error: storageError } = await supabase.storage
      .from("project-files")
      .remove([document.storage_path]);

    if (storageError) {
      return NextResponse.json({
        error: `Private storage cleanup failed: ${storageError.message}`
      }, { status: 500 });
    }
  }

  const { error: deleteError } = await supabase
    .from("documents")
    .delete()
    .eq("id", documentId)
    .eq("project_id", projectId);

  if (deleteError) {
    return NextResponse.json({
      error: `Source metadata could not be deleted after storage cleanup: ${deleteError.message}`
    }, { status: 500 });
  }

  return NextResponse.json({ deleted: true, documentId });
}
