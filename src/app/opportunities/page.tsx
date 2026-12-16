import { opportunities } from "@/data/opportunities";

export default function OpportunitiesPage(){return <div className="page">
  <div className="page-header"><div><div className="eyebrow">Career Agent</div><h1>Academic opportunities</h1><p>The original Ankademia opportunity-discovery idea remains part of the platform—now connected to the same academic profile and research context.</p></div><button className="btn btn-primary">＋ Track opportunity</button></div>
  <div className="grid grid-3">{opportunities.map(o=><div className="card opportunity" key={o.title}>
    <div className="org">{o.org}</div><h3>{o.title}</h3><div className="meta-row"><span>{o.country}</span><span>Deadline: {o.deadline}</span></div>
    <p className="description">{o.description}</p><div className="tags">{o.tags.map(t=><span className="tag" key={t}>{t}</span>)}</div>
    <div className="meta-row" style={{justifyContent:"space-between"}}><strong>{o.match}% profile fit</strong><span>Explain match →</span></div>
    <div className="match-bar"><span style={{width:`${o.match}%`}} /></div>
  </div>)}</div>
</div>}
