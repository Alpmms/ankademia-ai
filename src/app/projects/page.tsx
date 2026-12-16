import Link from "next/link";
import { redirect } from "next/navigation";
import { createProject, deleteProject } from "./actions";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type Params = Promise<Record<string, string | string[] | undefined>>;

export default async function ProjectsPage({ searchParams }: { searchParams: Params }) {
  const params = await searchParams;
  const errorMessage = typeof params.error === "string" ? params.error : null;

  if (!isSupabaseConfigured()) {
    return <div className="page">
      <div className="page-header"><div><div className="eyebrow">Persistent Projects</div><h1>Project persistence is ready to connect.</h1><p>The code path is implemented, but this deployment still needs Supabase environment variables and the Phase-1 migration.</p></div><Link className="btn btn-secondary" href="/research">Open demo workspace</Link></div>
      <div className="card card-pad"><span className="badge badge-warn">Backend not configured</span><h3 style={{marginTop:12}}>Next step: connect a Supabase project.</h3><p className="small">Once connected, accounts, Academic Passport profiles, private projects, memberships and storage policies use database-enforced access controls.</p></div>
    </div>;
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/auth");

  const { data: projects, error } = await supabase
    .from("projects")
    .select("id,title,description,status,created_at,updated_at")
    .order("updated_at", { ascending: false });

  return <div className="page">
    <div className="page-header">
      <div><div className="eyebrow">Persistent Projects</div><h1>Your academic workspaces.</h1><p>Projects are private by default and become shareable only through explicit memberships and permissions.</p></div>
      <span className="badge badge-accent">{auth.user.email}</span>
    </div>

    {(error || errorMessage) && <div className="card card-pad" style={{marginBottom:18,color:"#9b3636"}}>{errorMessage || error?.message}</div>}

    <div className="grid grid-2">
      <form action={createProject} className="card card-pad auth-form">
        <span className="badge badge-accent">New project</span>
        <h2>Create research workspace</h2>
        <label>Project title<input name="title" placeholder="e.g. Resilient Modulus Validation Review" required minLength={3} /></label>
        <label>Description<textarea name="description" placeholder="Research question, scope, or project context" rows={4} /></label>
        <button className="btn btn-primary">Create project</button>
      </form>

      <div className="card card-pad">
        <span className="badge">{projects?.length || 0} projects</span>
        <h2>Recent projects</h2>
        <div className="source-list">
          {!projects?.length && <div className="empty small">No persistent projects yet.</div>}
          {projects?.map(project => <div className="source-item" key={project.id}>
            <strong><Link href={`/research?project=${project.id}`}>{project.title}</Link></strong>
            <span>{project.description || "Research project"} · {project.status}</span>
            <div style={{display:"flex",gap:8,marginTop:8}}>
              <Link className="btn btn-secondary btn-small" href={`/research?project=${project.id}`}>Open</Link>
              <form action={deleteProject}>
                <input type="hidden" name="project_id" value={project.id} />
                <button className="btn btn-ghost btn-small">Delete</button>
              </form>
            </div>
          </div>)}
        </div>
      </div>
    </div>
  </div>;
}
