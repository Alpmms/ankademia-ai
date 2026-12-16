"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { AcademicSource, EvidencePassage, PaperResult } from "@/lib/types";

type ChatMessage = { role: "user" | "ai"; text: string; evidence?: EvidencePassage[] };
type PersistentDocument = {
  id: string;
  original_name: string;
  title?: string | null;
  source_type: string;
  parse_status: string;
  doi?: string | null;
  source_url?: string | null;
  metadata?: Record<string, unknown> | null;
};

function uid(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2,8)}`;
}

function sourceFromDocument(document: PersistentDocument): AcademicSource {
  const metadata = document.metadata || {};
  const abstract = typeof metadata.abstract === "string" ? metadata.abstract : undefined;
  const authors = Array.isArray(metadata.authors)
    ? metadata.authors.filter((author): author is string => typeof author === "string")
    : undefined;

  return {
    id: document.id,
    name: document.title || document.original_name,
    title: document.title || undefined,
    kind: document.source_type === "paper" ? "paper" : "uploaded",
    text: abstract,
    abstract,
    authors,
    year: typeof metadata.year === "number" ? metadata.year : undefined,
    journal: typeof metadata.journal === "string" ? metadata.journal : undefined,
    doi: document.doi || undefined,
    url: document.source_url || undefined,
    parseStatus: document.parse_status,
    persistent: true,
    retracted: metadata.is_retracted === true,
    pulled: metadata.is_pulled === true
  };
}

export default function ResearchWorkspace({ initialProjectId }: { initialProjectId: string | null }) {
  const router = useRouter();
  const projectId = initialProjectId;
  const [projectName, setProjectName] = useState<string | null>(null);
  const [loadingProject, setLoadingProject] = useState(false);
  const [sources, setSources] = useState<AcademicSource[]>([]);
  const [paperQuery, setPaperQuery] = useState("resilient modulus validation machine learning");
  const [papers, setPapers] = useState<PaperResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [doiQuery, setDoiQuery] = useState("");
  const [doiResult, setDoiResult] = useState<PaperResult | null>(null);
  const [doiError, setDoiError] = useState<string | null>(null);
  const [verifyingDoi, setVerifyingDoi] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "ai",
      text: "Add your own documents or discover scholarly papers. Then ask a question across the project library. Ankademia will surface the supporting passages instead of hiding the evidence."
    }
  ]);

  const latestEvidence = useMemo(
    () => [...messages].reverse().find(message => message.evidence?.length)?.evidence || [],
    [messages]
  );

  useEffect(() => {
    if (!projectId) return;

    let cancelled = false;
    async function loadProject() {
      setLoadingProject(true);
      try {
        const res = await fetch(`/api/projects/${projectId}/files`);
        const data = await res.json();
        if (!res.ok) {
          if (res.status === 401) router.push("/auth");
          else setMessages(prev => [...prev, { role: "ai", text: data.error || "Could not load the persistent project." }]);
          return;
        }
        if (cancelled) return;
        setProjectName(data.project?.title || "Persistent research project");
        setSources((data.documents || []).map(sourceFromDocument));
      } finally {
        if (!cancelled) setLoadingProject(false);
      }
    }

    loadProject();
    return () => { cancelled = true; };
  }, [projectId, router]);

  async function searchPapers() {
    if (!paperQuery.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(`/api/search-papers?q=${encodeURIComponent(paperQuery)}`);
      const data = await res.json();
      setPapers(data.results || []);
    } finally {
      setSearching(false);
    }
  }

  async function verifyDoi() {
    const doi = doiQuery.trim();
    if (!doi) return;

    setVerifyingDoi(true);
    setDoiError(null);
    setDoiResult(null);

    try {
      const res = await fetch(`/api/verify-doi?doi=${encodeURIComponent(doi)}`);
      const data = await res.json();

      if (!res.ok) {
        setDoiError(data.error || "DOI could not be verified.");
        return;
      }

      setDoiResult(data.work || null);
    } finally {
      setVerifyingDoi(false);
    }
  }

  async function addPaper(paper: PaperResult) {
    if (sources.some(source => source.doi && paper.doi && source.doi === paper.doi)) return;

    let id = paper.id;
    let persistent = false;

    if (projectId) {
      const res = await fetch(`/api/projects/${projectId}/papers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(paper)
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Could not save paper to project.");
        return;
      }
      if (data.duplicate) {
        alert(data.warning || "This scholarly work is already in the project.");
        return;
      }
      id = data.document.id;
      persistent = true;
    }

    setSources(prev => [{
      id,
      name: paper.title,
      title: paper.title,
      kind: "paper",
      authors: paper.authors,
      year: paper.year,
      doi: paper.doi,
      url: paper.url,
      journal: paper.journal,
      abstract: paper.abstract,
      text: paper.abstract,
      parseStatus: paper.abstract ? "ready" : "metadata_only",
      persistent,
      retracted: paper.retracted,
      pulled: paper.pulled
    }, ...prev]);
  }

  async function uploadFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    const additions: AcademicSource[] = [];

    try {
      for (const file of Array.from(files)) {
        const form = new FormData();
        form.append("file", file);

        const endpoint = projectId
          ? `/api/projects/${projectId}/files`
          : "/api/parse-document";

        const res = await fetch(endpoint, { method: "POST", body: form });
        const data = await res.json();

        if (!res.ok) {
          alert(`${file.name}: ${data.error || "Upload failed"}`);
          continue;
        }

        if (data.duplicate) {
          alert(`${file.name}: ${data.warning || "This exact file is already in the project."}`);
          continue;
        }

        additions.push({
          id: projectId ? data.document.id : uid("upload"),
          name: projectId ? data.document.original_name : data.name,
          kind: "uploaded",
          text: data.text,
          parseStatus: projectId ? data.document.parse_status : "ready",
          persistent: Boolean(projectId)
        });

        if (data.warning) alert(`${file.name}: stored, but ${data.warning}`);
      }

      setSources(prev => [...additions, ...prev]);
    } finally {
      setUploading(false);
    }
  }

  async function removeSource(source: AcademicSource) {
    if (!projectId || !source.persistent) return;

    const approved = window.confirm(
      `Remove "${source.name}" from this project? Its indexed evidence and private stored file, when present, will also be removed.`
    );
    if (!approved) return;

    const res = await fetch(
      `/api/projects/${projectId}/files/${encodeURIComponent(source.id)}`,
      { method: "DELETE" }
    );
    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "Could not remove this source.");
      return;
    }

    setSources(prev => prev.filter(item => item.id !== source.id));
  }

  async function ask() {
    const q = question.trim();
    if (!q) return;

    setQuestion("");
    setMessages(prev => [...prev, { role: "user", text: q }]);
    setAsking(true);

    try {
      const endpoint = projectId
        ? `/api/projects/${projectId}/ask`
        : "/api/ask";

      const body = projectId
        ? { question: q }
        : { question: q, sources };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json();

      setMessages(prev => [...prev, {
        role: "ai",
        text: data.answer || data.error || "No answer",
        evidence: data.evidence || []
      }]);
    } finally {
      setAsking(false);
    }
  }

  const persistentMode = Boolean(projectId);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Research Workspace · V0.2</div>
          <h1>{projectName || "Ask across the evidence."}</h1>
          <p>Import your own material, discover scholarly papers, compare passages and keep each answer linked to its source.</p>
        </div>
        <span className={`badge ${persistentMode ? "badge-accent" : ""}`}>
          {persistentMode ? "Persistent private project" : "Demo workspace"}
        </span>
      </div>

      {persistentMode && (
        <div className="persistence-banner">
          <span>{loadingProject ? "Loading persistent project…" : "Files and paper metadata are saved to this private project. Evidence retrieval uses persisted chunks when available."}</span>
          <a className="btn btn-ghost btn-small" href="/projects">All projects →</a>
        </div>
      )}

      <div className="workspace-grid">
        <section className="panel">
          <div className="panel-head">
            <h3>Project library</h3>
            <span className="badge">{sources.length} sources</span>
          </div>

          <div className="panel-body">
            <label className="dropzone" style={{display:"block",cursor:"pointer"}}>
              <strong>{uploading ? "Storing & indexing files…" : "Upload academic files"}</strong><br />
              <span className="small">
                {persistentMode
                  ? "PDF, DOCX, XLSX, CSV, TXT · Phase-1 direct upload ≤ 50 MB"
                  : "PDF, DOCX, XLSX, CSV, TXT · local prototype parsing"}
              </span>
              <input type="file" multiple hidden onChange={event => uploadFiles(event.target.files)} />
            </label>

            <div className="section-head" style={{marginTop:18}}>
              <h2 style={{fontSize:13}}>Discover papers</h2>
            </div>

            <div className="search-row">
              <input
                value={paperQuery}
                onChange={event => setPaperQuery(event.target.value)}
                onKeyDown={event => event.key === "Enter" && searchPapers()}
                placeholder="Search scholarly literature"
              />
              <button className="btn btn-primary btn-small" onClick={searchPapers}>
                {searching ? "…" : "Search"}
              </button>
            </div>

            {papers.slice(0,4).map(paper => (
              <div className="paper-result" key={paper.id}>
                <h4>{paper.title}</h4>
                <p>
                  {paper.authors.slice(0,3).join(", ")}
                  {paper.authors.length > 3 ? " et al." : ""}
                  {" · "}{paper.year || "n.d."}
                  {paper.journal ? ` · ${paper.journal}` : ""}
                </p>
                <div className="paper-actions">
                  <button className="btn btn-secondary btn-small" onClick={() => addPaper(paper)}>＋ Add</button>
                  {paper.doi && <span className="badge">DOI ✓</span>}
                  {paper.openAccess && <span className="badge badge-accent">Open access</span>}
                  {paper.pulled && <span className="badge badge-danger">Pulled source</span>}
                  {paper.retracted && <span className="badge badge-danger">Retracted</span>}
                </div>
              </div>
            ))}

            <div className="section-head" style={{marginTop:18}}>
              <h2 style={{fontSize:13}}>Verify a DOI</h2>
            </div>
            <div className="search-row">
              <input
                value={doiQuery}
                onChange={event => setDoiQuery(event.target.value)}
                onKeyDown={event => event.key === "Enter" && verifyDoi()}
                placeholder="10.xxxx/..."
              />
              <button className="btn btn-secondary btn-small" onClick={verifyDoi} disabled={verifyingDoi}>
                {verifyingDoi ? "…" : "Verify"}
              </button>
            </div>

            {doiError && <div className="integrity-card integrity-error">{doiError}</div>}
            {doiResult && (
              <div className={`integrity-card ${doiResult.pulled ? "integrity-danger" : "integrity-ok"}`}>
                <strong>{doiResult.pulled ? "Integrity warning" : "DOI verified"}</strong>
                <span>{doiResult.title}</span>
                <small>
                  {doiResult.year || "n.d."}
                  {doiResult.journal ? ` · ${doiResult.journal}` : ""}
                  {doiResult.retracted ? " · RETRACTED" : doiResult.pulled ? " · PULLED/WITHDRAWN" : ""}
                </small>
                {doiResult.pulled && doiResult.pullNotices?.length ? (
                  <small>{doiResult.pullNotices.map(notice => [notice.type, notice.title].filter(Boolean).join(": ")).join(" · ")}</small>
                ) : null}
                <button className="btn btn-ghost btn-small" onClick={() => addPaper(doiResult)}>
                  ＋ Add verified work
                </button>
              </div>
            )}

            <div className="source-list">
              {sources.length === 0 && <div className="empty small">No project sources yet.</div>}
              {sources.map(source => (
                <div className="source-item" key={source.id}>
                  <strong>{source.name}</strong>
                  <span>
                    {source.kind === "paper"
                      ? `${source.year || ""}${source.doi ? ` · DOI ${source.doi}` : ""}${source.pulled ? " · PULLED" : ""}`
                      : `Uploaded document · ${source.parseStatus || (source.text ? "ready" : "metadata")}`}
                  </span>
                  {persistentMode && source.persistent && (
                    <div className="source-item-actions">
                      <button className="btn btn-ghost btn-small" onClick={() => removeSource(source)}>
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h3>Research conversation</h3>
            <span className="badge badge-accent">Source-grounded</span>
          </div>

          <div className="panel-body">
            <div className="chat-feed">
              {messages.map((message,index) => (
                <div key={index} className={`message ${message.role === "user" ? "message-user" : "message-ai"}`}>
                  {message.role === "ai" && <div className="answer-title">Ankademia</div>}
                  <div style={{whiteSpace:"pre-wrap"}}>{message.text}</div>
                  {message.evidence?.map((evidence,evidenceIndex) => (
                    <span key={evidenceIndex} className="citation-chip">
                      [{evidenceIndex+1}] {evidence.sourceName.slice(0,34)}
                    </span>
                  ))}
                </div>
              ))}
              {asking && <div className="message message-ai">Retrieving supporting passages…</div>}
            </div>
          </div>

          <div className="chat-compose">
            <textarea
              value={question}
              onChange={event => setQuestion(event.target.value)}
              onKeyDown={event => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  ask();
                }
              }}
              placeholder="Example: Which sources used independent or grouped validation?"
            />
            <button className="btn btn-primary" onClick={ask} disabled={asking}>Ask</button>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h3>Evidence panel</h3>
            <span className="badge">Traceable</span>
          </div>
          <div className="panel-body evidence">
            {latestEvidence.length === 0 && (
              <div className="empty small">Ask a question to see the passages supporting the response.</div>
            )}
            {latestEvidence.map((evidence,index) => (
              <div className="evidence-card" key={`${evidence.sourceId}-${index}`}>
                <div className="source">[{index+1}] {evidence.sourceName}</div>
                <blockquote>
                  {evidence.passage.slice(0,480)}
                  {evidence.passage.length > 480 ? "…" : ""}
                </blockquote>
                <div className="e-meta">
                  <span>{evidence.locator}</span>
                  <span>{evidence.doi ? "DOI linked" : "Source text"}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="section-head">
        <h2>Literature matrix</h2>
        {persistentMode && projectId ? (
          <a className="btn btn-secondary btn-small" href={`/api/projects/${projectId}/export/matrix`}>
            Export XLSX
          </a>
        ) : (
          <span>Open a persistent project to export XLSX</span>
        )}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Source</th>
              <th>Year</th>
              <th>Type</th>
              <th>Evidence status</th>
              <th>DOI / link</th>
            </tr>
          </thead>
          <tbody>
            {sources.length === 0 ? (
              <tr><td colSpan={5} className="muted">Add project sources to build the matrix.</td></tr>
            ) : sources.map(source => (
              <tr key={source.id}>
                <td>{source.name}</td>
                <td>{source.year || "—"}</td>
                <td>{source.kind}</td>
                <td>
                  {source.kind === "paper"
                    ? (source.pulled
                        ? "Pulled / verify before use"
                        : (source.abstract ? "Abstract available" : "Metadata only"))
                    : (source.parseStatus || (source.text ? "ready" : "metadata"))}
                </td>
                <td>{source.doi || source.url || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
