import { PageHeading, Panel, PrimaryButton, ProgressBar, SectionHeading } from '../components/Shared';

export default function AlgorithmPage({ config, updateConfig, onRun, running, progress, message, error, stale, validationErrors }) {
  const activeStep = running ? (progress < 0.04 ? 0 : progress < 0.34 ? 1 : progress < 0.78 ? 2 : 3) : -1;
  const steps = [
    ['Initialize', 'Create valid random job-to-machine assignments.'],
    ['Evaluate', 'Calculate total energy and the longest machine completion time.'],
    ['Select and vary', 'Use Pareto rank, crossover, and mutation to make new schedules.'],
    ['Keep strong trade-offs', 'Elitism preserves good candidates for the next generation.'],
  ];
  return <div className="view optimize-view">
    <PageHeading eyebrow="Optimize" title="Set the search" description="The genetic algorithm explores machine assignments and keeps multiple non-dominated schedules." />
    {stale && <div className="notice notice-warning">Current results are out of date. This run will use the latest job data and settings.</div>}
    {error && <div className="notice notice-error" role="alert">{error}</div>}
    <div className="optimize-layout">
      <Panel className="config-panel">
        <SectionHeading title="Search controls" subtitle="Keep the population and run length small for a quick class demo." />
        <div className="ga-fields">
          <label className="field">Population size <span>How many candidate schedules evolve together.</span><input type="number" min="10" max="150" step="1" value={config.populationSize} onChange={(e) => updateConfig('populationSize', e.target.value)} /><small>10–150 schedules</small></label>
          <label className="field">Generations <span>How many rounds of selection and variation.</span><input type="number" min="5" max="250" step="1" value={config.generations} onChange={(e) => updateConfig('generations', e.target.value)} /><small>5–250 generations</small></label>
          <label className="field field-range">Mutation rate <strong>{Number(config.mutationRate).toFixed(2)}</strong><span>Chance that each job gets a different machine assignment.</span><input type="range" min="0" max="1" step="0.01" value={config.mutationRate} onChange={(e) => updateConfig('mutationRate', Number(e.target.value))} /><small>0 means no mutation · 1 means every gene mutates</small></label>
          <label className="field">Random seed <span>Reuse a seed to reproduce the same search.</span><input type="number" min="0" max="999999" step="1" value={config.seed} onChange={(e) => updateConfig('seed', e.target.value)} /><small>Whole number from 0 to 999999</small></label>
        </div>
        {validationErrors.length > 0 && <div className="validation-list" role="status"><b>Check these settings</b><ul>{validationErrors.slice(0, 4).map((item) => <li key={item}>{item}</li>)}</ul></div>}
        <div className="run-row"><PrimaryButton onClick={onRun} disabled={running || validationErrors.length > 0}>{running ? 'Searching…' : 'Run scheduler'}</PrimaryButton><span>{message || 'The seeded search is repeatable.'}</span></div>
      </Panel>
      <Panel className="search-explainer">
        <SectionHeading title="What happens in a run" subtitle="Both objectives stay separate throughout the search." />
        <ol className={`process-list ${running ? 'process-running' : ''}`}>
          {steps.map(([title, description], index) => <li key={title} className={activeStep === index ? 'process-active' : ''} aria-current={activeStep === index ? 'step' : undefined}><span>0{index + 1}</span><div><b>{title}</b><p>{description}</p></div></li>)}
        </ol>
      </Panel>
    </div>
    <Panel className="run-progress-panel"><div className="progress-heading"><div><b>{running ? 'Searching schedules' : progress === 1 ? 'Search complete' : 'Run progress'}</b><span>{message || 'Progress appears here while the genetic algorithm runs.'}</span></div><strong>{Math.round(progress * 100)}%</strong></div><ProgressBar value={progress}/></Panel>
  </div>;
}
