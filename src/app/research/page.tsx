"use client";

import { useMemo, useState } from "react";
import type { AcademicSource, EvidencePassage, PaperResult } from "@/lib/types";

type ChatMessage = { role: "user" | "ai"; text: string; evidence?: EvidencePassage[] };

function uid(prefix: string) { return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2,8)}`; }

export default function ResearchPage() {
  const [sources, setSources] = useState<AcademicSource[]>([]);
  const [paperQuery, setPaperQuery] = useState("resilient modulus validation machine learning");
  const [papers, setPapers] = useState<PaperResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "ai", text: "Add your own documents or discover scholarly papers. Then ask a question across the project library. Ankademia will surface the supporting passages instead of hiding the evidence." }
  ]);

  const latestEvidence = useMemo(() => [...messages].reverse().find(m=>m.evidence?.length)?.evidence || [], [messages]);

  async function searchPapers() {
    if (!paperQuery.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(`/api/search-papers?q=${encodeURIComponent(paperQuery)}`);
      const data = await res.json();
      setPapers(data.results || []);
    } finally { setSearching(false); }
  }

  function addPaper(p: PaperResult) {
    if (sources.some(s=>s.id===p.id)) return;
    setSources(prev => [{
      id:p.id, name:p.title, title:p.title, kind:"paper", authors:p.authors, year:p.year, doi:p.doi,
      url:p.url, journal:p.journal, abstract:p.abstract, text:p.abstract
    }, ...prev]);
  }

  async function uploadFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    const additions: AcademicSource[] = [];
    for (const file of Array.from(files)) {
      const form = new FormData(); form.append("file", file);
      const res = await fetch("/api/parse-document", { method:"POST", body:form });
      const data = await res.json();
      if (res.ok) additions.push({ id:uid("upload"), name:data.name, kind:"uploaded", text:data.text });
      else alert(`${file.name}: ${data.error || "Upload failed"}`);
    }
    setSources(prev=>[...additions,...prev]);
    setUploading(false);
  }

  async function ask() {
    const q = question.trim();
    if (!q) return;
    setQuestion("");
    setMessages(prev=>[...prev,{role:"user",text:q}]);
    setAsking(true);
    try {
      const res = await fetch("/api/ask", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({question:q,sources}) });
      const data = await res.json();
      setMessages(prev=>[...prev,{role:"ai",text:data.answer || data.error || "No answer",evidence:data.evidence || []}]);
    } finally { setAsking(false); }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Research Workspace · V0.1</div>
          <h1>Ask across the evidence.</h1>
          <p>Import your own material, discover scholarly papers, compare passages and keep each answer linked to its source.</p>
        </div>
        <span className="badge badge-accent">Private prototype</span>
      </div>

      <div className="workspace-grid">
        <section className="panel">
          <div className="panel-head"><h3>Project library</h3><span className="badge">{sources.length} sources</span></div>
          <div className="panel-body">
            <label className="dropzone" style={{display:"block",cursor:"pointer"}}>
              <strong>{uploading ? "Reading files…" : "Upload academic files"}</strong><br />
              <span className="small">PDF, DOCX, XLSX, CSV, TXT · up to 500 MB/file</span>
              <input type="file" multiple hidden onChange={e=>uploadFiles(e.target.files)} />
            </label>

            <div className="section-head" style={{marginTop:18}}><h2 style={{fontSize:13}}>Discover papers</h2></div>
            <div className="search-row">
              <input value={paperQuery} onChange={e=>setPaperQuery(e.target.value)} onKeyDown={e=>e.key==="Enter"&&searchPapers()} placeholder="Search scholarly literature" />
              <button className="btn btn-primary btn-small" onClick={searchPapers}>{searching ? "…" : "Search"}</button>
            </div>
            {papers.slice(0,4).map(p=>(
              <div className="paper-result" key={p.id}>
                <h4>{p.title}</h4>
                <p>{p.authors.slice(0,3).join(", ")}{p.authors.length>3?" et al.":""} · {p.year || "n.d."} {p.journal?`· ${p.journal}`:""}</p>
                <div className="paper-actions">
                  <button className="btn btn-secondary btn-small" onClick={()=>addPaper(p)}>＋ Add</button>
                  {p.doi && <span className="badge">DOI ✓</span>}
                  {p.openAccess && <span className="badge badge-accent">Open access</span>}
                </div>
              </div>
            ))}

            <div className="source-list">
              {sources.length===0 && <div className="empty small">No project sources yet.</div>}
              {sources.map(s=>(
                <div className="source-item" key={s.id}>
                  <strong>{s.name}</strong>
                  <span>{s.kind === "paper" ? `${s.year || ""}${s.doi?` · DOI ${s.doi}`:""}` : "Uploaded document · text extracted"}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head"><h3>Research conversation</h3><span className="badge badge-accent">Source-grounded</span></div>
          <div className="panel-body">
            <div className="chat-feed">
              {messages.map((m,i)=>(
                <div key={i} className={`message ${m.role==="user"?"message-user":"message-ai"}`}>
                  {m.role==="ai" && <div className="answer-title">Ankademia</div>}
                  <div style={{whiteSpace:"pre-wrap"}}>{m.text}</div>
                  {m.evidence?.map((e,j)=><span key={j} className="citation-chip">[{j+1}] {e.sourceName.slice(0,34)}</span>)}
                </div>
              ))}
              {asking && <div className="message message-ai">Retrieving supporting passages…</div>}
            </div>
          </div>
          <div className="chat-compose">
            <textarea value={question} onChange={e=>setQuestion(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();ask();}}} placeholder="Example: Which sources used independent or grouped validation?" />
            <button className="btn btn-primary" onClick={ask} disabled={asking}>Ask</button>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head"><h3>Evidence panel</h3><span className="badge">Traceable</span></div>
          <div className="panel-body evidence">
            {latestEvidence.length===0 && <div className="empty small">Ask a question to see the passages supporting the response.</div>}
            {latestEvidence.map((e,i)=>(
              <div className="evidence-card" key={`${e.sourceId}-${i}`}>
                <div className="source">[{i+1}] {e.sourceName}</div>
                <blockquote>{e.passage.slice(0,480)}{e.passage.length>480?"…":""}</blockquote>
                <div className="e-meta"><span>{e.locator}</span><span>{e.doi?"DOI verified":"Source text"}</span></div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="section-head"><h2>Literature matrix</h2><span>Editable/exportable layer comes next</span></div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Source</th><th>Year</th><th>Type</th><th>Evidence status</th><th>DOI / link</th></tr></thead>
          <tbody>
            {sources.length===0 ? <tr><td colSpan={5} className="muted">Add project sources to build the matrix.</td></tr> : sources.map(s=>(
              <tr key={s.id}><td>{s.name}</td><td>{s.year || "—"}</td><td>{s.kind}</td><td>{s.text?"Text available":"Metadata only"}</td><td>{s.doi || s.url || "—"}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
