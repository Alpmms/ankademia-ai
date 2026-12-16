"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

function value(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim();
}

function fail(message: string): never {
  redirect(`/auth?error=${encodeURIComponent(message)}`);
}

export async function signIn(formData: FormData) {
  if (!isSupabaseConfigured()) fail("Supabase is not configured yet.");

  const email = value(formData, "email");
  const password = value(formData, "password");
  if (!email || !password) fail("Email and password are required.");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) fail(error.message);

  revalidatePath("/", "layout");
  redirect("/projects");
}

export async function signUp(formData: FormData) {
  if (!isSupabaseConfigured()) fail("Supabase is not configured yet.");

  const email = value(formData, "email");
  const password = value(formData, "password");
  const displayName = value(formData, "display_name");
  if (!email || password.length < 8) fail("Use a valid email and a password with at least 8 characters.");

  const supabase = await createClient();
  const redirectTo = process.env.NEXT_PUBLIC_SITE_URL
    ? `${process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")}/auth/confirm?next=/projects`
    : undefined;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: redirectTo,
      data: displayName ? { display_name: displayName } : undefined
    }
  });

  if (error) fail(error.message);

  if (data.session) {
    revalidatePath("/", "layout");
    redirect("/projects");
  }

  redirect("/auth?message=Check%20your%20email%20to%20confirm%20your%20account.");
}

export async function signOut() {
  if (!isSupabaseConfigured()) redirect("/");
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
