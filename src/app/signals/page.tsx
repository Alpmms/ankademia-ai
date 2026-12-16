const signals=[
  {icon:"P",title:"New paper worth reviewing",text:"A recent study uses section-aware validation for infrastructure prediction models.",reason:"Why it matters: this overlaps with a validation question saved in your active research project.",type:"Paper"},
  {icon:"O",title:"Potential graduate opportunity",text:"A funded research opening intersects with machine learning and infrastructure data.",reason:"Why it matters: the required methods overlap with skills in your Academic Passport.",type:"Opportunity"},
  {icon:"D",title:"Conference deadline approaching",text:"An abstract deadline is approaching for a conference aligned with your current project.",reason:"Why it matters: one active manuscript could be adapted into an abstract with limited extra work.",type:"Deadline"}
];
export default function SignalsPage(){return <div className="page">
  <div className="page-header"><div><div className="eyebrow">Academic Signal</div><h1>What deserves your attention.</h1><p>Not another infinite feed. Ankademia filters papers, opportunities and deadlines against your actual academic context.</p></div><span className="badge badge-accent">3 high-value signals</span></div>
  <div className="grid">{signals.map(s=><div className="card signal" key={s.title}><div className="signal-icon">{s.icon}</div><div><span className="badge">{s.type}</span><h3>{s.title}</h3><p>{s.text}</p><div className="reason">{s.reason}</div></div><button className="btn btn-secondary btn-small">Review</button></div>)}</div>
</div>}
