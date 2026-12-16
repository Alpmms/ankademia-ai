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

export async function deleteProject(formData: FormData) {
  if (!isSupabaseConfigured()) return;
  const projectId = String(formData.get("project_id") || "");
  if (!projectId) return;

  const supabase = await createClient();
  await supabase.from("projects").delete().eq("id", projectId);
  revalidatePath("/projects");
}
