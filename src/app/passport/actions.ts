"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const allowedVisibility = new Set([
  "private",
  "invite_only",
  "verified_faculty",
  "mutual",
  "institution",
  "global"
]);

function text(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim();
}

function list(formData: FormData, key: string) {
  return text(formData, key)
    .split(",")
    .map(value => value.trim())
    .filter(Boolean)
    .slice(0, 40);
}

export async function updatePassport(formData: FormData) {
  if (!isSupabaseConfigured()) redirect("/passport?error=Supabase%20is%20not%20configured.");

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/auth");

  const collaborationVisibility = text(formData, "collaboration_visibility") || "private";

  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: text(formData, "display_name") || null,
      headline: text(formData, "headline") || null,
      institution: text(formData, "institution") || null,
      role: text(formData, "role") || null,
      research_interests: list(formData, "research_interests"),
      skills: list(formData, "skills"),
      collaboration_visibility: allowedVisibility.has(collaborationVisibility)
        ? collaborationVisibility
        : "private",
      updated_at: new Date().toISOString()
    })
    .eq("id", auth.user.id);

  if (error) redirect(`/passport?error=${encodeURIComponent(error.message)}`);

  revalidatePath("/passport");
  redirect("/passport?saved=1");
}
