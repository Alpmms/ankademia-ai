import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { signOut } from "@/app/auth/actions";

export default async function Topbar() {
  let email: string | null = null;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase.auth.getUser();
      email = data.user?.email || null;
    } catch {
      email = null;
    }
  }

  return (
    <header className="topbar">
      <div className="topbar-search">
        <span className="search-glyph">⌕</span>
        <input aria-label="Search Ankademia" placeholder="Search projects, papers, people, opportunities…" />
      </div>

      {email ? (
        <div className="user-pill">
          <div className="avatar">{email.slice(0,2).toUpperCase()}</div>
          <div className="user-copy">
            <strong>{email}</strong>
            <span>Private workspace</span>
          </div>
          <form action={signOut}><button className="btn btn-ghost btn-small">Sign out</button></form>
        </div>
      ) : (
        <Link className="btn btn-secondary btn-small" href="/auth">
          {isSupabaseConfigured() ? "Sign in" : "Connect account"}
        </Link>
      )}
    </header>
  );
}
