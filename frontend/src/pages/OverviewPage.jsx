import { ArrowRight, Boxes, Clock3, GitBranch, Zap } from 'lucide-react';
import { PrimaryButton } from '../components/Shared';

export default function OverviewPage({ problem, result, stale, error, running, onNavigate, onRun }) {
  const current = result && !stale;
  const bestEnergy = current ? Math.min(...result.pareto.map((item) => item.fitness.energy)).toFixed(2) : '—';
  const bestMakespan = current ? Math.min(...result.pareto.map((item) => item.fitness.makespan)).toFixed(2) : '—';
  const stats = [
    { icon: Boxes, label: 'Jobs', value: problem.jobs.length },
    { icon: GitBranch, label: 'Machines', value: problem.machines.length },
    { icon: Zap, label: 'Best energy', value: bestEnergy, unit: current ? 'units' : '' },
    { icon: Clock3, label: 'Best makespan', value: bestMakespan, unit: current ? 'time units' : '' },
    { icon: GitBranch, label: 'Pareto schedules', value: current ? result.pareto.length : '—' },
  ];
  return <div className="view overview-view">
    <section className="lab-hero">
      <div className="lab-hero-copy">
        <span className="hero-kicker"><i /> COMPUTATIONAL SCHEDULING LAB</span>
        <h1>Find your balance between speed and energy.</h1>
        <p>Explore how a genetic algorithm shapes efficient schedules from competing objectives, one machine assignment at a time.</p>
        <div className="overview-actions">
          <PrimaryButton icon={ArrowRight} onClick={onRun} disabled={running}>{running ? 'Searching…' : 'Run scheduler'}</PrimaryButton>
          <button className="text-action" onClick={() => onNavigate('jobs')}>Configure workload <ArrowRight size={15}/></button>
          <span className={`run-status ${current ? 'status-current' : stale ? 'status-stale' : ''}`}><i/>{current ? 'Results are current' : stale ? 'Results need rerunning' : 'Ready to run'}</span>
        </div>
      </div>
      <div className="flow-illustration" aria-label="Jobs flowing through three processors" role="img">
        <svg viewBox="0 0 620 300" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs><linearGradient id="flow" x1="70" y1="150" x2="550" y2="150" gradientUnits="userSpaceOnUse"><stop stopColor="var(--blue)" stopOpacity=".22"/><stop offset=".52" stopColor="var(--cyan)" stopOpacity=".76"/><stop offset="1" stopColor="var(--blue)" stopOpacity=".35"/></linearGradient><radialGradient id="glow" cx="0" cy="0" r="1" gradientTransform="matrix(0 118 -210 0 342 145)" gradientUnits="userSpaceOnUse"><stop stopColor="var(--blue)" stopOpacity=".2"/><stop offset="1" stopColor="var(--page)" stopOpacity="0"/></radialGradient></defs>
          <ellipse cx="340" cy="148" rx="230" ry="133" fill="url(#glow)"/>
          <path d="M122 150H222M382 150H480" stroke="url(#flow)" strokeWidth="2" strokeDasharray="5 8"/>
          <path d="M303 107C303 85 245 84 245 61M303 193C303 215 245 216 245 239M382 150H432" stroke="var(--border)" strokeWidth="1.5"/>
          <rect x="42" y="126" width="80" height="48" rx="9" fill="var(--surface)" stroke="var(--border)"/><rect x="55" y="137" width="22" height="8" rx="4" fill="var(--blue)"/><rect x="82" y="137" width="26" height="8" rx="4" fill="var(--surface-raised)"/><rect x="55" y="151" width="38" height="6" rx="3" fill="var(--border)"/><rect x="98" y="151" width="10" height="6" rx="3" fill="var(--cyan)"/>
          <rect x="222" y="111" width="160" height="78" rx="13" fill="var(--surface)" stroke="var(--blue)" strokeOpacity=".65"/><rect x="236" y="125" width="26" height="50" rx="7" fill="var(--surface-raised)" stroke="var(--border)"/><path d="M243 150h12M249 143v14" stroke="var(--cyan)" strokeWidth="1.5"/><text x="275" y="144" fill="var(--text)" fontSize="12" fontFamily="Inter, sans-serif">PROCESSOR</text><text x="275" y="163" fill="var(--text-muted)" fontSize="10" fontFamily="Inter, sans-serif">ASSIGN · EVALUATE</text><circle cx="360" cy="132" r="3" fill="var(--success)"/><circle cx="360" cy="150" r="3" fill="var(--cyan)"/><circle cx="360" cy="168" r="3" fill="var(--blue)"/>
          <rect x="432" y="54" width="142" height="42" rx="8" fill="var(--surface)" stroke="var(--border)"/><circle cx="449" cy="75" r="4" fill="var(--success)"/><path d="M463 75h33" stroke="var(--border)" strokeWidth="4" strokeLinecap="round"/><path d="M463 75h24" stroke="var(--success)" strokeWidth="4" strokeLinecap="round"/><text x="509" y="79" fill="var(--text-secondary)" fontSize="10" fontFamily="Inter, sans-serif">ENERGY</text>
          <rect x="432" y="129" width="142" height="42" rx="8" fill="var(--surface)" stroke="var(--border)"/><circle cx="449" cy="150" r="4" fill="var(--cyan)"/><path d="M463 150h33" stroke="var(--border)" strokeWidth="4" strokeLinecap="round"/><path d="M463 150h19" stroke="var(--cyan)" strokeWidth="4" strokeLinecap="round"/><text x="509" y="154" fill="var(--text-secondary)" fontSize="10" fontFamily="Inter, sans-serif">MAKESPAN</text>
          <rect x="432" y="204" width="142" height="42" rx="8" fill="var(--surface)" stroke="var(--border)"/><circle cx="449" cy="225" r="4" fill="var(--blue)"/><path d="M463 225h33" stroke="var(--border)" strokeWidth="4" strokeLinecap="round"/><path d="M463 225h27" stroke="var(--blue)" strokeWidth="4" strokeLinecap="round"/><text x="509" y="229" fill="var(--text-secondary)" fontSize="10" fontFamily="Inter, sans-serif">PARETO</text>
          <circle cx="122" cy="150" r="3" fill="var(--cyan)"/><circle cx="222" cy="150" r="3" fill="var(--cyan)"/><circle cx="432" cy="150" r="3" fill="var(--cyan)"/>
          <text x="43" y="112" fill="var(--text-muted)" fontSize="10" letterSpacing="2" fontFamily="Inter, sans-serif">JOBS</text><text x="222" y="91" fill="var(--text-muted)" fontSize="10" letterSpacing="2" fontFamily="Inter, sans-serif">SEARCH CORE</text><text x="432" y="36" fill="var(--text-muted)" fontSize="10" letterSpacing="2" fontFamily="Inter, sans-serif">OBJECTIVES</text>
        </svg>
      </div>
    </section>
    {error && <div className="notice notice-error" role="alert">{error}</div>}
    <section className="summary-grid" aria-label="Project summary">{stats.map(({ icon: Icon, label, value, unit }) => <div className="summary-item" key={label}><span className="summary-icon"><Icon size={17}/></span><div><span>{label}</span><b>{value}</b>{unit && <small>{unit}</small>}</div></div>)}</section>
    {stale && <div className="notice notice-warning">Your latest results use older data or settings. Run again to refresh the summary.</div>}
    <section className="how-it-works">
      <div><span className="section-overline">A small, explainable model</span><h2>Three steps to compare schedules</h2><p>Jobs are assigned to one machine each. Each machine processes its jobs sequentially, with no overlap.</p></div>
      <ol><li><span>1</span><b>Enter jobs</b><small>Set processing time and energy rate on each machine.</small></li><li><span>2</span><b>Run the genetic algorithm</b><small>Selection and mutation explore alternative assignments.</small></li><li><span>3</span><b>Compare the Pareto front</b><small>Choose between energy use and completion time.</small></li></ol>
    </section>
    <p className="overview-units-note">Energy values are illustrative units. Completion time is the longest total workload on any machine.</p>
  </div>;
}
