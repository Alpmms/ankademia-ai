export default function Topbar() {
  return (
    <header className="topbar">
      <div className="topbar-search">
        <span className="search-glyph">⌕</span>
        <input aria-label="Search Ankademia" placeholder="Search projects, papers, people, opportunities…" />
      </div>
      <div className="user-pill">
        <div className="avatar">MM</div>
        <div className="user-copy">
          <strong>Academic workspace</strong>
          <span>Private prototype</span>
        </div>
      </div>
    </header>
  );
}
