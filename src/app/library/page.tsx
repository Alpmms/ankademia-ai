const items=[
  ["Papers","42","Peer-reviewed and open scholarly sources"],
  ["Uploaded files","19","PDF, DOCX, XLSX and course materials"],
  ["Datasets","4","Project data and analysis-ready files"],
  ["Research notes","12","Evidence-linked notes and decisions"]
];
export default function LibraryPage(){return <div className="page">
  <div className="page-header"><div><div className="eyebrow">Knowledge Workspace</div><h1>One library for academic work.</h1><p>Files should remain connected to projects, notes, evidence and later analyses instead of being scattered across unrelated tools.</p></div><button className="btn btn-primary">↑ Upload</button></div>
  <div className="grid grid-2">{items.map(([name,count,desc])=><div className="card card-pad" key={name}><span className="badge">{count} items</span><h3 style={{marginTop:12}}>{name}</h3><p className="small">{desc}</p><button className="btn btn-ghost btn-small">Open collection →</button></div>)}</div>
  <div className="section-head"><h2>Storage architecture</h2><span>Prototype → production</span></div>
  <div className="card card-pad"><p className="small" style={{margin:0}}>The production path keeps original files in private object storage, extracted text/chunks in project-scoped indexes, and evidence links back to the original document. Large-file ingestion is asynchronous in the production architecture; this prototype processes supported files directly.</p></div>
</div>}
