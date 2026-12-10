import { useMemo } from 'react';
import { Download } from 'lucide-react';
import { CartesianGrid, Cell, ReferenceDot, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from 'recharts';
import { EmptyState, PageHeading, Panel, SectionHeading } from '../components/Shared';

const format = (value) => Number(value).toFixed(2);

function exportCsv(result) {
  const rows = [['Rank', 'Energy (units)', 'Makespan (time units)', ...result.problem.machines.map((machine) => `${machine.name} jobs`)]];
  result.pareto.forEach((candidate, index) => {
    const assignments = result.problem.machines.map((_, machineIndex) => result.problem.jobs
      .filter((_, jobIndex) => candidate.genes[jobIndex] === machineIndex)
      .map((job) => job.name).join(' | '));
    rows.push([index + 1, candidate.fitness.energy, candidate.fitness.makespan, ...assignments]);
  });
  const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  link.download = 'ecosched-pareto-results.csv';
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function ResultsPage({ result, stale, selectedIndex, onSelect, onNavigate, onRun }) {
  const points = useMemo(() => result?.pareto.map((item, index) => ({ energy: item.fitness.energy, makespan: item.fitness.makespan, index })) || [], [result]);
  if (!result) return <div className="view results-view">
    <PageHeading eyebrow="Results" title="Compare schedules" description="The Pareto front appears after the first run." />
    <Panel><EmptyState title="No schedules yet" description="Edit the job data if you like, choose the search settings, then run the scheduler." action={<button className="btn btn-primary" onClick={() => onNavigate('optimize')}>Set up a run</button>} /></Panel>
  </div>;

  const selected = result.pareto[Math.min(selectedIndex, result.pareto.length - 1)];
  const energyBest = result.pareto.reduce((best, item) => item.fitness.energy < best.fitness.energy ? item : best, result.pareto[0]);
  const timeBest = result.pareto.reduce((best, item) => item.fitness.makespan < best.fitness.makespan ? item : best, result.pareto[0]);
  const machines = result.problem.machines.map((machine, machineIndex) => {
    const jobs = result.problem.jobs.flatMap((job, jobIndex) => candidateJob(selected, jobIndex, machineIndex)
      ? [{ job, jobIndex, duration: Number(job.processingTime[machineIndex]), energy: Number(job.processingTime[machineIndex]) * Number(job.energyRate[machineIndex]) }]
      : []);
    return { machine, jobs, completion: selected.fitness.machineTimes[machineIndex] };
  });

  return <div className="view results-view">
    <PageHeading eyebrow="Results" title="Pareto schedules" description="Each point is non-dominated: improving one objective means giving up something on the other." action={<button className="btn btn-secondary" onClick={() => exportCsv(result)}><Download size={15}/> Export CSV</button>} />
    {stale && <div className="notice notice-warning">These results are from an earlier version of your data or settings. Rerun to update the front.<button className="text-action" onClick={onRun}>Run scheduler</button></div>}
    <div className="best-pair">
      <div><span>Lowest energy</span><b>{format(energyBest.fitness.energy)} <small>units</small></b><small>Makespan {format(energyBest.fitness.makespan)} time units</small></div>
      <div><span>Shortest completion time</span><b>{format(timeBest.fitness.makespan)} <small>time units</small></b><small>Energy {format(timeBest.fitness.energy)} units</small></div>
      <div className="front-total"><span>Non-dominated schedules</span><b>{result.pareto.length}</b><small>Population {result.config.populationSize} · {result.history.length} generations · seed {result.config.seed}</small></div>
    </div>
    <div className="results-layout">
      <Panel className="pareto-panel">
        <SectionHeading title="Pareto front" subtitle="Select a point or table row to inspect that assignment." />
        <div className="chart-legend"><span><i/> Pareto schedule</span><span><i className="legend-selected"/> Selected schedule</span></div>
        <ResponsiveContainer width="100%" height={390}>
          <ScatterChart margin={{ top: 14, right: 20, bottom: 26, left: 12 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 5" />
            <XAxis type="number" dataKey="energy" name="Energy" tick={{ fill: 'var(--text-secondary)', fontSize: 13 }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} label={{ value: 'Energy (units)', position: 'insideBottom', offset: -16, fill: 'var(--text-secondary)', fontSize: 14 }} />
            <YAxis type="number" dataKey="makespan" name="Makespan" tick={{ fill: 'var(--text-secondary)', fontSize: 13 }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} label={{ value: 'Completion time (time units)', angle: -90, position: 'insideLeft', fill: 'var(--text-secondary)', fontSize: 14 }} />
            <Tooltip cursor={{ stroke: 'var(--cyan)', strokeDasharray: '3 3' }} contentStyle={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13 }} formatter={(value, name) => [`${format(value)} ${name === 'Energy' ? 'units' : 'time units'}`, name]} />
            <Scatter data={points} onClick={(point) => onSelect(point?.payload?.index ?? 0)}>
              {points.map((point) => <Cell key={point.index} fill={point.index === selectedIndex ? 'var(--cyan)' : 'var(--blue)'} stroke="var(--text)" strokeWidth={2} cursor="pointer" />)}
            </Scatter>
            <ReferenceDot x={energyBest.fitness.energy} y={energyBest.fitness.makespan} r={7} fill="none" stroke="var(--success)" strokeWidth={2} />
            <ReferenceDot x={timeBest.fitness.energy} y={timeBest.fitness.makespan} r={7} fill="none" stroke="var(--coral)" strokeWidth={2} />
          </ScatterChart>
        </ResponsiveContainer>
        <p className="chart-caption">Green ring: energy-best. Coral ring: time-best. A schedule may be best in both only when the objectives align.</p>
      </Panel>
      <Panel className="selected-schedule">
        <SectionHeading title={`Schedule ${selectedIndex + 1}`} subtitle="Jobs are listed in input order. Order does not affect completion time in this model." />
        <div className="schedule-objectives"><span>Energy <b>{format(selected.fitness.energy)}</b></span><span>Completion <b>{format(selected.fitness.makespan)}</b></span></div>
        <div className="machine-schedules">{machines.map(({ machine, jobs, completion }) => <section className="machine-schedule" key={machine.id}>
          <div className="machine-heading"><h3>{machine.name}</h3><span>Finishes at {format(completion)}</span></div>
          {jobs.length ? <ol>{jobs.map(({ job, jobIndex, duration, energy }) => <li key={job.id}><span>{job.name}</span><small>{format(duration)} time units</small><b>{format(energy)} energy</b><i>{jobIndex + 1}</i></li>)}</ol> : <p className="empty-machine">No jobs assigned</p>}
        </section>)}</div>
      </Panel>
    </div>
    <Panel className="schedule-table-panel">
      <SectionHeading title="All non-dominated schedules" subtitle="Rank 1 is the returned Pareto front. Choose a row to view its machine assignments." />
      <div className="compact-table-scroll"><table className="data-table results-table"><thead><tr><th>Schedule</th><th>Pareto rank</th><th>Energy (units)</th><th>Makespan (time units)</th><th>Assignments</th></tr></thead><tbody>{result.pareto.map((candidate, index) => <tr key={candidate.genes.join('-')} onClick={() => onSelect(index)} className={index === selectedIndex ? 'row-selected' : ''}><td>{index + 1}</td><td>1</td><td>{format(candidate.fitness.energy)}</td><td>{format(candidate.fitness.makespan)}</td><td>{result.problem.machines.map((machine, machineIndex) => `${machine.name}: ${result.problem.jobs.filter((_, jobIndex) => candidate.genes[jobIndex] === machineIndex).map((job) => job.name).join(', ') || '—'}`).join(' · ')}</td></tr>)}</tbody></table></div>
    </Panel>
  </div>;
}

function candidateJob(candidate, jobIndex, machineIndex) {
  return candidate.genes[jobIndex] === machineIndex;
}
