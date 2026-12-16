import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { updatePassport } from "./actions";

type Params = Promise<Record<string, string | string[] | undefined>>;

function join(values?: string[] | null) {
  return (values || []).join(", ");
}

function initials(name?: string | null) {
  const parts = (name || "Academic Researcher").trim().split(/\s+/).filter(Boolean);
  return parts.slice(0,2).map(part => part[0]?.toUpperCase()).join("") || "AR";
}

export default async function PassportPage({ searchParams }: { searchParams: Params }) {
  const params = await searchParams;
  const error = typeof params.error === "string" ? params.error : null;
  const saved = params.saved === "1";

  if (!isSupabaseConfigured()) {
    return <div className="page">
      <div className="page-header">
        <div><div className="eyebrow">Academic Passport</div><h1>Your academic identity, under your control.</h1><p>The persistent Passport implementation is ready. Connect Supabase to save identity, interests, skills and discovery preferences.</p></div>
      </div>
      <div className="card profile-card">
        <div className="profile-avatar">AR</div>
        <div><h2>Academic Researcher</h2><p>Demo profile · persistence not configured</p><div className="tags"><span className="tag">Research interests</span><span className="tag">Skills</span><span className="tag">Collaboration preferences</span></div></div>
      </div>
    </div>;
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/auth");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("display_name,headline,institution,role,research_interests,skills,collaboration_visibility")
    .eq("id", auth.user.id)
    .single();

  const name = profile?.display_name || auth.user.email?.split("@")[0] || "Academic Researcher";

  return <div className="page">
    <div className="page-header">
      <div>
        <div className="eyebrow">Academic Passport · Persistent</div>
        <h1>Your academic identity, under your control.</h1>
        <p>This profile will power research recommendations, opportunity discovery and—only when you opt in—future collaboration matching.</p>
      </div>
      <span className="badge badge-accent">Private by default</span>
    </div>

    {(error || profileError) && <div className="card card-pad" style={{marginBottom:18,color:"#9b3636"}}>{error || profileError?.message}</div>}
    {saved && <div className="card card-pad" style={{marginBottom:18,color:"#176e54"}}>Academic Passport saved.</div>}

    <div className="card profile-card">
      <div className="profile-avatar">{initials(name)}</div>
      <div>
        <h2>{name}</h2>
        <p>{profile?.headline || profile?.role || "Academic researcher"}</p>
        <div className="tags">
          {(profile?.research_interests || []).slice(0,4).map((interest:string) => <span className="tag" key={interest}>{interest}</span>)}
          {(profile?.skills || []).slice(0,4).map((skill:string) => <span className="tag" key={skill}>{skill}</span>)}
          <span className="tag">{profile?.collaboration_visibility || "private"}</span>
        </div>
      </div>
    </div>

    <div className="grid grid-2" style={{marginTop:18}}>
      <form action={updatePassport} className="card card-pad auth-form">
        <span className="badge badge-accent">Profile</span>
        <h2>Edit Academic Passport</h2>

        <label>Name<input name="display_name" defaultValue={profile?.display_name || ""} /></label>
        <label>Academic headline<input name="headline" defaultValue={profile?.headline || ""} placeholder="e.g. Ph.D. researcher · ML for infrastructure" /></label>
        <label>Institution<input name="institution" defaultValue={profile?.institution || ""} /></label>
        <label>Role<input name="role" defaultValue={profile?.role || ""} placeholder="Ph.D. Student, Professor, Researcher…" /></label>
        <label>Research interests<textarea name="research_interests" rows={4} defaultValue={join(profile?.research_interests)} placeholder="Machine learning, geotechnical engineering, remote sensing…" /></label>
        <label>Skills<textarea name="skills" rows={3} defaultValue={join(profile?.skills)} placeholder="Python, PyTorch, statistics, OpenCV…" /></label>

        <label>Collaboration discovery
          <select name="collaboration_visibility" defaultValue={profile?.collaboration_visibility || "private"}>
            <option value="private">Private / not discoverable</option>
            <option value="invite_only">Invite only</option>
            <option value="verified_faculty">Verified faculty only</option>
            <option value="mutual">Mutual match only</option>
            <option value="institution">My institution only</option>
            <option value="global">Global academic discovery</option>
          </select>
        </label>

        <button className="btn btn-primary">Save Passport</button>
      </form>

      <div className="card card-pad">
        <span className="badge">Privacy design</span>
        <h2>What this does—and does not expose</h2>
        <p className="small">Research interests and skills belong to your account. Private project files, unpublished papers, lab messages and hidden project descriptions are separate data scopes and are not made discoverable merely because you enable collaboration matching.</p>
        <p className="small">Future matching will use permissioned profile evidence and explain why a connection was suggested rather than exposing private raw workspace content.</p>
        <div className="tags">
          <span className="tag">User-controlled</span>
          <span className="tag">Consent-based matching</span>
          <span className="tag">Project isolation</span>
        </div>
      </div>
    </div>
  </div>;
}
