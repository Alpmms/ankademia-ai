import { signIn, signUp } from "./actions";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type Params = Promise<Record<string, string | string[] | undefined>>;

export default async function AuthPage({ searchParams }: { searchParams: Params }) {
  const params = await searchParams;
  const error = typeof params.error === "string" ? params.error : null;
  const message = typeof params.message === "string" ? params.message : null;
  const configured = isSupabaseConfigured();

  return (
    <div className="page" style={{maxWidth:980}}>
      <div className="page-header">
        <div>
          <div className="eyebrow">Ankademia Account</div>
          <h1>Keep your academic workspace persistent.</h1>
          <p>Authentication unlocks private projects, project-scoped files, Academic Passport data, and later collaboration controls.</p>
        </div>
      </div>

      {!configured && (
        <div className="card card-pad" style={{marginBottom:18}}>
          <span className="badge badge-warn">Configuration required</span>
          <h3 style={{marginTop:12}}>Supabase is not connected in this deployment.</h3>
          <p className="small">Add the public Supabase URL and publishable key to the deployment environment. The public research demo remains usable without them.</p>
        </div>
      )}

      {error && <div className="card card-pad" style={{marginBottom:18,color:"#9b3636"}}>{error}</div>}
      {message && <div className="card card-pad" style={{marginBottom:18,color:"#176e54"}}>{message}</div>}

      <div className="grid grid-2">
        <form action={signIn} className="card card-pad auth-form">
          <span className="badge badge-accent">Existing account</span>
          <h2>Sign in</h2>
          <label>Email<input type="email" name="email" autoComplete="email" required disabled={!configured} /></label>
          <label>Password<input type="password" name="password" autoComplete="current-password" required disabled={!configured} /></label>
          <button className="btn btn-primary" disabled={!configured}>Sign in</button>
        </form>

        <form action={signUp} className="card card-pad auth-form">
          <span className="badge">New researcher</span>
          <h2>Create account</h2>
          <label>Name<input name="display_name" autoComplete="name" disabled={!configured} /></label>
          <label>Email<input type="email" name="email" autoComplete="email" required disabled={!configured} /></label>
          <label>Password<input type="password" name="password" autoComplete="new-password" minLength={8} required disabled={!configured} /></label>
          <button className="btn btn-secondary" disabled={!configured}>Create account</button>
        </form>
      </div>
    </div>
  );
}
