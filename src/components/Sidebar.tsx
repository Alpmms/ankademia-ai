"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const primary = [
  ["/", "⌂", "Home"],
  ["/projects", "▦", "Projects"],
  ["/research", "⌕", "Research"],
  ["/library", "▤", "Library"],
  ["/opportunities", "◎", "Opportunities"],
  ["/signals", "◌", "Signals"],
  ["/passport", "◇", "Academic Passport"]
];

const later = [
  ["#", "◫", "Labs"],
  ["#", "↔", "Network"],
  ["#", "✦", "Create & Publish"]
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="sidebar">
      <div className="brand-lockup">
        <div className="brand-mark">A</div>
        <div className="brand-word">ankademia<span>AI</span></div>
      </div>

      <div className="nav-section">
        <div className="nav-label">Workspace</div>
        {primary.map(([href, icon, label]) => (
          <Link key={label} className={`nav-link ${pathname === href ? "active" : ""}`} href={href}>
            <span className="nav-icon">{icon}</span>{label}
          </Link>
        ))}
      </div>

      <div className="nav-section">
        <div className="nav-label">Coming later</div>
        {later.map(([href, icon, label]) => (
          <span key={label} className="nav-link" style={{opacity:.52, cursor:"default"}}>
            <span className="nav-icon">{icon}</span>{label}
          </span>
        ))}
      </div>

      <div className="sidebar-card">
        <strong>Evidence-first by design</strong>
        <p>Important academic claims should trace back to the source passage, not just an AI answer.</p>
      </div>
    </aside>
  );
}
