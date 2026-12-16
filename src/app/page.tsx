import Link from "next/link";

const projects = [
  {name:"Resilient Modulus · Validation Review", type:"Research project", sources:42, note:"12 evidence-linked notes"},
  {name:"Cold Regions Manuscript", type:"Paper", sources:31, note:"Target journal saved"},
  {name:"CEE 483 · Soil Mechanics", type:"Course", sources:18, note:"Exam-prep workspace"}
];

export default function HomePage() {
  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Academic operating system</div>
          <h1>Your research, connected.</h1>
          <p>Keep papers, evidence, notes, data, opportunities and project context in one persistent academic workspace.</p>
        </div>
        <Link className="btn btn-primary" href="/research">＋ New research project</Link>
      </div>

      <div className="card hero-card">
        <h2>What are you working on today?</h2>
        <p>Start from your own files, discover scholarly sources, compare evidence and keep every important claim traceable.</p>
        <div className="quick-actions">
          <Link className="btn btn-primary" href="/research">⌕ Research papers</Link>
          <Link className="btn btn-secondary" href="/research">↑ Upload sources</Link>
          <Link className="btn btn-secondary" href="/opportunities">◎ Find opportunities</Link>
          <Link className="btn btn-secondary" href="/signals">◌ View academic signals</Link>
        </div>
      </div>

      <div className="grid grid-3" style={{marginTop:18}}>
        <div className="card stat"><div className="label">Sources in workspace</div><div className="value">91</div><div className="trend">Evidence stays connected to projects</div></div>
        <div className="card stat"><div className="label">Verified notes</div><div className="value">27</div><div className="trend">Claim → passage → source</div></div>
        <div className="card stat"><div className="label">Saved opportunities</div><div className="value">8</div><div className="trend">Career module preserved from original Ankademia</div></div>
      </div>

      <div className="section-head"><h2>Recent projects</h2><span>Persistent academic context</span></div>
      <div className="grid grid-3">
        {projects.map((p, i) => (
          <div className="card project-card" key={p.name}>
            <div className="project-top">
              <div className="project-icon">{["R","P","C"][i]}</div>
              <span className="badge badge-accent">Active</span>
            </div>
            <h3 style={{marginTop:16}}>{p.name}</h3>
            <p className="small">{p.type}</p>
            <div className="meta-row"><span>{p.sources} sources</span><span>{p.note}</span></div>
          </div>
        ))}
      </div>

      <div className="section-head"><h2>Build path</h2><span>Now → next</span></div>
      <div className="grid grid-2">
        <div className="card card-pad">
          <span className="badge badge-accent">Now</span>
          <h3 style={{marginTop:12}}>Research Workspace</h3>
          <p className="small">Large-source library, scholarly discovery, source-grounded Q&A, evidence tracing, literature comparison and export.</p>
        </div>
        <div className="card card-pad">
          <span className="badge">Next</span>
          <h3 style={{marginTop:12}}>Academic Brain + Network</h3>
          <p className="small">Persistent passport, signals, opportunity tracking, lab workspaces and consent-based academic matching.</p>
        </div>
      </div>
    </div>
  );
}
