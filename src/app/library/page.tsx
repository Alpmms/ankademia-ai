import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const demoItems = [
  ["Papers","—","Peer-reviewed and open scholarly sources"],
  ["Uploaded files","—","PDF, DOCX, XLSX and course materials"],
  ["Datasets","—","Project data and analysis-ready files"],
  ["Research notes","—","Evidence-linked notes and decisions"]
];

export default async function LibraryPage() {
  if (!isSupabaseConfigured()) {
    return <div className="page">
      <div className="page-header">
        <div><div className="eyebrow">Knowledge Workspace</div><h1>One library for academic work.</h1><p>Connect persistence to make this library span projects and sessions.</p></div>
        <Link className="btn btn-primary" href="/research">Open demo workspace</Link>
      </div>
      <div className="grid grid-2">{demoItems.map(([name,count,desc])=><div className="card card-pad" key={name}><span className="badge">{count} items</span><h3 style={{marginTop:12}}>{name}</h3><p className="small">{desc}</p></div>)}</div>
    </div>;
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/auth");

  const { data: documents, error } = await supabase
    .from("documents")
    .select("id,project_id,original_name,title,source_type,parse_status,doi,source_url,size_bytes,created_at,metadata,projects(title)")
    .order("created_at", { ascending: false })
    .limit(100);

  const rows = documents || [];
  const papers = rows.filter(item => item.source_type === "paper").length;
  const uploads = rows.filter(item => item.source_type === "upload").length;
  const datasets = rows.filter(item => item.source_type === "dataset").length;
  const ready = rows.filter(item => item.parse_status === "ready").length;

  const items = [
    ["Papers", String(papers), "Scholarly sources saved across your accessible projects"],
    ["Uploaded files", String(uploads), "Private project files stored under project permissions"],
    ["Datasets", String(datasets), "Structured data sources saved to research projects"],
    ["Indexed sources", String(ready), "Sources ready for persistent evidence retrieval"]
  ];

  return <div className="page">
    <div className="page-header">
      <div>
        <div className="eyebrow">Knowledge Workspace · Persistent</div>
        <h1>One library for academic work.</h1>
        <p>Your accessible papers and files remain linked to their projects, provenance and evidence index.</p>
      </div>
      <Link className="btn btn-primary" href="/projects">＋ Add through project</Link>
    </div>

    {error && <div className="card card-pad" style={{marginBottom:18,color:"#9b3636"}}>{error.message}</div>}

    <div className="grid grid-2">
      {items.map(([name,count,desc])=><div className="card card-pad" key={name}>
        <span className="badge">{count} items</span>
        <h3 style={{marginTop:12}}>{name}</h3>
        <p className="small">{desc}</p>
      </div>)}
    </div>

    <div className="section-head">
      <h2>Recent sources</h2>
      <span>Latest 100 accessible items</span>
    </div>

    <div className="table-wrap">
      <table>
        <thead><tr><th>Source</th><th>Project</th><th>Type</th><th>Status</th><th>DOI / source</th></tr></thead>
        <tbody>
          {!rows.length ? <tr><td colSpan={5} className="muted">No persistent sources yet.</td></tr> : rows.map((document:any) => {
            const relation = document.projects as { title?: string } | { title?: string }[] | null;
            const projectTitle = Array.isArray(relation) ? relation[0]?.title : relation?.title;
            return <tr key={document.id}>
              <td><Link href={`/research?project=${document.project_id}`}>{document.title || document.original_name}</Link></td>
              <td>{projectTitle || "Research project"}</td>
              <td>{document.source_type}</td>
              <td>{document.parse_status}</td>
              <td>{document.doi || document.source_url || "—"}</td>
            </tr>;
          })}
        </tbody>
      </table>
    </div>
  </div>;
}
