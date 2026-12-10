import { useState } from 'react';
import { FlaskConical, Play } from 'lucide-react';
import { CartesianGrid, Cell, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from 'recharts';
import { runGeneticAlgorithm } from '../ga';
import { PageHeading, Panel, SectionHeading } from '../components/Shared';

const palette = ['var(--blue)', 'var(--cyan)', 'var(--success)'];
const fmt = (value) => Number(value).toFixed(2);

export default function PlaygroundPage({ problem, config }) {
  const [experiments, setExperiments] = useState([]);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState('Each run uses the current workload and seeded search settings.');

  const runExperiments = async () => {
    if (running) return;
    setRunning(true);
    setExperiments([]);
    const base = { ...config, populationSize: Number(config.populationSize), generations: Number(config.generations), mutationRate: Number(config.mutationRate), seed: Number(config.seed) };
    const plans = [
      { name: 'Baseline', note: `${base.generations} generations`, config: base },
      { name: 'Longer search', note: `${Math.min(250, Math.max(base.generations + 15, base.generations * 2))} generations`, config: { ...base, generations: Math.min(250, Math.max(base.generations + 15, base.generations * 2)) } },
      { name: 'Higher mutation', note: '0.25 mutation rate', config: { ...base, mutationRate: 0.25 } },
    ];
    const outputs = [];
    try {
      for (let index = 0; index < plans.length; index += 1) {
        const plan = plans[index];
        setStatus(`Running ${plan.name.toLowerCase()} experiment (${index + 1} of ${plans.length})…`);
        const output = await runGeneticAlgorithm(problem, plan.config);
        outputs.push({ ...plan, output });
        setExperiments([...outputs]);
      }
      setStatus('All three experiments completed on the current workload.');
    } catch (error) {
      setStatus(`Experiment stopped: ${error.message}`);
    } finally {
      setRunning(false);
    }
  };

  return <div className="view playground-view">
    <PageHeading eyebrow="Experiment bench" title="Algorithm Playground" description="Compare real genetic-algorithm runs while changing one search setting at a time." action={<button className="btn btn-primary" onClick={runExperiments} disabled={running}><Play size={15}/>{running ? 'Running experiments…' : 'Run comparison'}</button>} />
    <div className="experiment-note"><FlaskConical size={17}/><span>{status}</span></div>
    <div className="playground-layout">
      <Panel className="experiment-chart-panel">
        <SectionHeading title="Experiment Pareto fronts" subtitle="Energy is on the x axis; completion time is on the y axis. Each panel shows its run’s final front." />
        {experiments.length ? <div className="experiment-mini-charts">{experiments.map((experiment, index) => <div className="experiment-mini-chart" key={experiment.name}>
          <h3><i style={{ background: palette[index] }}/>{experiment.name}</h3>
          <ResponsiveContainer width="100%" height={220}>
            <ScatterChart margin={{ top: 7, right: 10, bottom: 8, left: -12 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 5" />
              <XAxis type="number" dataKey="energy" name="Energy" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} />
              <YAxis type="number" dataKey="makespan" name="Makespan" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 12 }} formatter={(value, name) => [`${fmt(value)} ${name === 'Energy' ? 'units' : 'time units'}`, name]} />
              <Scatter data={experiment.output.pareto.map((item) => ({ energy: item.fitness.energy, makespan: item.fitness.makespan }))} fill={palette[index]}>
                {experiment.output.pareto.map((item, pointIndex) => <Cell key={`${item.genes.join('-')}-${pointIndex}`} fill={palette[index]} />)}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>)}</div> : <div className="playground-empty"><div><FlaskConical size={23}/></div><b>Ready for a controlled comparison</b><p>Run the same workload with a baseline, a longer search, and a higher mutation rate. No sample points are fabricated.</p></div>}
      </Panel>
      <Panel className="experiment-summary-panel">
        <SectionHeading title="Run summary" subtitle="Best values found in each experiment." />
        {experiments.length ? <div className="experiment-list">{experiments.map((item, index) => {
          const bestEnergy = item.output.pareto.reduce((best, candidate) => candidate.fitness.energy < best.fitness.energy ? candidate : best, item.output.pareto[0]);
          const bestTime = item.output.pareto.reduce((best, candidate) => candidate.fitness.makespan < best.fitness.makespan ? candidate : best, item.output.pareto[0]);
          return <article className="experiment-item" key={item.name}>
            <div className="experiment-title"><i style={{ background: palette[index] }}/><div><b>{item.name}</b><small>{item.note}</small></div><strong>{item.output.pareto.length} <small>front points</small></strong></div>
            <div className="experiment-values"><span>Best energy <b>{fmt(bestEnergy.fitness.energy)}</b></span><span>Best makespan <b>{fmt(bestTime.fitness.makespan)}</b></span></div>
          </article>;
        })}</div> : <div className="experiment-summary-empty">Run comparison to populate this panel from computed schedules.</div>}
        <p className="experiment-footnote">The seeded runs are reproducible. A larger or more diverse search can discover a different front; it does not guarantee a global optimum.</p>
      </Panel>
    </div>
  </div>;
}
