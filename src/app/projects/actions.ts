"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function createProject(formData: FormData) {
  if (!isSupabaseConfigured()) redirect("/projects?error=Supabase%20is%20not%20configured.");

  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  if (title.length < 3) redirect("/projects?error=Project%20title%20is%20too%20short.");

  const supabase = await createClient();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) redirect("/auth");

  const { data, error } = await supabase
    .from("projects")
    .insert({
      owner_id: auth.user.id,
      title,
      description: description || null,
      project_type: "research"
    })
    .select("id")
    .single();

  if (error) redirect(`/projects?error=${encodeURIComponent(error.message)}`);

  revalidatePath("/projects");
  redirect(`/research?project=${data.id}`);
}

async function removeStoragePaths(
  supabase: Awaited<ReturnType<typeof createClient>>,
  paths: string[]
) {
  const uniquePaths = [...new Set(paths.filter(Boolean))];

  for (let index = 0; index < uniquePaths.length; index += 100) {
    const batch = uniquePaths.slice(index, index + 100);
    const { error } = await supabase.storage.from("project-files").remove(batch);
    if (error) throw error;
  }
}

export async function deleteProject(formData: FormData) {
  if (!isSupabaseConfigured()) return;

  const projectId = String(formData.get("project_id") || "").trim();
  if (!projectId) return;

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/auth");

  // Verify ownership explicitly before touching Storage. RLS protects the final
  // database delete too, but this prevents a non-owner from triggering partial
  // cleanup of files they personally uploaded to a shared project.
  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id,owner_id")
    .eq("id", projectId)
    .single();

  if (projectError || !project || project.owner_id !== auth.user.id) {
    redirect("/projects?error=Only%20the%20project%20owner%20can%20delete%20this%20workspace.");
  }

  const { data: documents, error: documentError } = await supabase
    .from("documents")
    .select("storage_path")
    .eq("project_id", projectId)
    .not("storage_path", "is", null);

  if (documentError) {
    redirect(`/projects?error=${encodeURIComponent(documentError.message)}`);
  }

  try {
    await removeStoragePaths(
      supabase,
      (documents || [])
        .map(document => document.storage_path)
        .filter((path): path is string => typeof path === "string" && path.length > 0)
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not remove project files.";
    redirect(`/projects?error=${encodeURIComponent(`Storage cleanup failed: ${message}`)}`);
  }

  const { error: deleteError } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId);

  if (deleteError) {
    redirect(`/projects?error=${encodeURIComponent(deleteError.message)}`);
  }

  revalidatePath("/projects");
  revalidatePath("/library");
}
