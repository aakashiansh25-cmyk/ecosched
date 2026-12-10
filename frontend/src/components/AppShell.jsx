import { useState } from 'react';
import { Activity, BookOpen, ChevronRight, Dna, FlaskConical, House, Menu, RotateCcw, Settings2, X } from 'lucide-react';

const sections = [
  { id: 'overview', label: 'Overview', icon: House },
  { id: 'jobs', label: 'Problem Setup', icon: Settings2 },
  { id: 'optimize', label: 'Genetic Algorithm', icon: Dna },
  { id: 'results', label: 'Optimization Results', icon: Activity },
  { id: 'playground', label: 'Algorithm Playground', icon: FlaskConical },
  { id: 'about', label: 'About Project', icon: BookOpen },
];

const subtitles = {
  overview: 'Energy-aware scheduling, explained simply',
  jobs: 'Edit processing times and energy rates for each machine',
  optimize: 'Choose a repeatable genetic algorithm search',
  results: 'Explore and compare non-dominated schedules',
  playground: 'Run controlled experiments on real scheduling data',
  about: 'The model, search, and assumptions behind EcoSched',
};

export default function AppShell({ page, onNavigate, onReset, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const active = sections.find((section) => section.id === page) || sections[0];
  const navigate = (id) => { onNavigate(id); setMobileOpen(false); };
  return <div className="app-shell">
    {mobileOpen && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <button className="sidebar-close" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X size={18} /></button>
      <button className="brand" onClick={() => navigate('overview')}>
        <span className="brand-mark"><Dna size={21} /></span><span><b>EcoSched</b><small>Soft computing project</small></span>
      </button>
      <div className="nav-caption">Workspace</div>
      <nav className="side-nav" aria-label="Main navigation">
        {sections.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-link ${page === id ? 'nav-link-active' : ''}`} onClick={() => navigate(id)}>
          <Icon size={17} strokeWidth={1.8} /><span>{label}</span>{page === id && <i />}
        </button>)}
      </nav>
      <div className="sidebar-bottom"><div className="sidebar-version">EcoSched <span>v1.0</span></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar">
        <div className="topbar-left"><button className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={20} /></button><div className="breadcrumbs"><span>EcoSched</span><ChevronRight size={13} /><b>{active.label}</b></div><p>{subtitles[page] || subtitles.overview}</p></div>
        <button className="reset-action" onClick={onReset}><RotateCcw size={14} /><span>Reset demo</span></button>
      </header>
      <div className="view-content">{children}</div>
    </main>
  </div>;
}
