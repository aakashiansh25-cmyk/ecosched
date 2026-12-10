import { useEffect, useMemo, useRef, useState } from 'react';
import AppShell from './components/AppShell';
import OverviewPage from './pages/OverviewPage';
import SetupPage from './pages/SetupPage';
import AlgorithmPage from './pages/AlgorithmPage';
import ResultsPage from './pages/ResultsPage';
import AboutPage from './pages/AboutPage';
import PlaygroundPage from './pages/PlaygroundPage';
import { DEFAULT_CONFIG, SAMPLE_PROBLEM, runGeneticAlgorithm } from './ga';

const PAGE_IDS = new Set(['overview', 'jobs', 'optimize', 'results', 'playground', 'about']);
const copyProblem = (problem) => JSON.parse(JSON.stringify(problem));
const signatureFor = (problem, config) => JSON.stringify({ problem, config });

function initialState() {
  try {
    const saved = JSON.parse(localStorage.getItem('ecosched-project-v3') || 'null');
    if (saved?.problem?.jobs && saved?.config) return {
      page: PAGE_IDS.has(saved.page) ? saved.page : 'overview',
      problem: saved.problem, config: { ...DEFAULT_CONFIG, ...saved.config },
      result: saved.result || null, selectedIndex: saved.selectedIndex || 0,
    };
  } catch { /* Start with the editable sample when local storage is unavailable. */ }
  return { page: 'overview', problem: copyProblem(SAMPLE_PROBLEM), config: { ...DEFAULT_CONFIG }, result: null, selectedIndex: 0 };
}

function validate(problem, config) {
  const errors = [];
  if (problem.jobs.length < 2) errors.push('Add at least two jobs.');
  if (problem.jobs.length > 15) errors.push('This class demo supports up to 15 jobs.');
  problem.jobs.forEach((job, index) => {
    if (!job.name?.trim()) errors.push(`${job.id}: enter a job name.`);
    problem.machines.forEach((machine, machineIndex) => {
      const time = Number(job.processingTime[machineIndex]);
      const rate = Number(job.energyRate[machineIndex]);
      if (!Number.isFinite(time) || time <= 0) errors.push(`${job.id} on ${machine.name}: processing time must be greater than zero.`);
      if (!Number.isFinite(rate) || rate <= 0) errors.push(`${job.id} on ${machine.name}: energy rate must be greater than zero.`);
    });
  });
  if (!Number.isInteger(Number(config.populationSize)) || config.populationSize < 10 || config.populationSize > 150) errors.push('Population size must be an integer from 10 to 150.');
  if (!Number.isInteger(Number(config.generations)) || config.generations < 5 || config.generations > 250) errors.push('Generations must be an integer from 5 to 250.');
  if (!Number.isFinite(Number(config.mutationRate)) || config.mutationRate < 0 || config.mutationRate > 1) errors.push('Mutation rate must be between 0 and 1.');
  if (!Number.isInteger(Number(config.seed)) || config.seed < 0 || config.seed > 999999) errors.push('Seed must be a whole number from 0 to 999999.');
  return [...new Set(errors)];
}

export default function App() {
  const [session, setSession] = useState(initialState);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [savedMessage, setSavedMessage] = useState('');
  const activeRun = useRef(0);

  useEffect(() => {
    try { localStorage.setItem('ecosched-project-v3', JSON.stringify(session)); }
    catch { /* Local storage is a convenience, never a requirement to use the app. */ }
  }, [session]);

  const currentSignature = useMemo(() => signatureFor(session.problem, session.config), [session.problem, session.config]);
  const stale = Boolean(session.result && session.result.signature !== currentSignature);
  const validationErrors = useMemo(() => validate(session.problem, session.config), [session.problem, session.config]);

  const navigate = (page) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSession((current) => ({ ...current, page }));
  };
  const updateConfig = (key, value) => setSession((current) => ({ ...current, config: { ...current.config, [key]: value } }));
  const updateJob = (jobIndex, field, value, machineIndex) => {
    setSession((current) => {
      const jobs = current.problem.jobs.map((job, index) => {
        if (index !== jobIndex) return job;
        if (machineIndex === undefined) return { ...job, [field]: value };
        const values = [...job[field]];
        values[machineIndex] = value;
        return { ...job, [field]: values };
      });
      return { ...current, problem: { ...current.problem, jobs } };
    });
    setSavedMessage('Changes saved in this browser.');
    setError('');
  };
  const addJob = () => {
    setSession((current) => {
      if (current.problem.jobs.length >= 15) return current;
      const number = current.problem.jobs.length + 1;
      const job = { id: `J${number}`, name: `Job ${number}`, processingTime: [5, 4, 6], energyRate: [4, 2.5, 1.5] };
      return { ...current, problem: { ...current.problem, jobs: [...current.problem.jobs, job] } };
    });
    setSavedMessage('Job added and saved.');
  };
  const removeJob = (jobIndex) => {
    setSession((current) => current.problem.jobs.length <= 2 ? current : ({
      ...current, problem: { ...current.problem, jobs: current.problem.jobs.filter((_, index) => index !== jobIndex) },
    }));
    setSavedMessage('Job removed and saved.');
  };
  const restoreSample = () => {
    setSession((current) => ({ ...current, problem: copyProblem(SAMPLE_PROBLEM) }));
    setSavedMessage('Sample data restored.');
    setError('');
  };

  const run = async () => {
    if (running) return;
    const errors = validate(session.problem, session.config);
    if (errors.length) {
      setError(errors[0]);
      setMessage('Fix the highlighted data and settings before running.');
      return;
    }
    setError('');
    setProgress(0);
    setMessage('Initializing candidate schedules…');
    setRunning(true);
    const runId = activeRun.current + 1;
    activeRun.current = runId;
    const problem = copyProblem(session.problem);
    const config = { ...session.config, populationSize: Number(session.config.populationSize), generations: Number(session.config.generations), mutationRate: Number(session.config.mutationRate), seed: Number(session.config.seed) };
    try {
      const output = await runGeneticAlgorithm(problem, config, (generation, total) => {
        if (runId !== activeRun.current) return;
        setProgress(generation / total);
        setMessage(`Generation ${generation} of ${total}`);
      });
      if (runId !== activeRun.current) return;
      const signature = signatureFor(session.problem, session.config);
      setSession((current) => ({ ...current, result: { ...output, problem, config, signature }, selectedIndex: 0, page: 'results' }));
      setProgress(1);
      setMessage(`Finished with ${output.pareto.length} non-dominated schedules.`);
    } catch (runError) {
      if (runId !== activeRun.current) return;
      setError(`The search could not finish: ${runError.message}`);
    } finally {
      if (runId === activeRun.current) setRunning(false);
    }
  };
  const reset = () => {
    activeRun.current += 1;
    setSession({ page: 'overview', problem: copyProblem(SAMPLE_PROBLEM), config: { ...DEFAULT_CONFIG }, result: null, selectedIndex: 0 });
    setProgress(0); setMessage('Sample project restored.'); setError(''); setSavedMessage('');
  };

  const shared = { stale, result: session.result, error, running, progress, message, validationErrors };
  let page;
  switch (session.page) {
    case 'jobs': page = <SetupPage problem={session.problem} updateJob={updateJob} addJob={addJob} removeJob={removeJob} restoreSample={restoreSample} savedMessage={savedMessage} onRun={run} {...shared} />; break;
    case 'optimize': page = <AlgorithmPage config={session.config} updateConfig={updateConfig} onRun={run} {...shared} />; break;
    case 'results': page = <ResultsPage result={session.result} stale={stale} selectedIndex={session.selectedIndex} onSelect={(selectedIndex) => setSession((current) => ({ ...current, selectedIndex }))} onNavigate={navigate} onRun={run} />; break;
    case 'playground': page = <PlaygroundPage problem={session.problem} config={session.config} />; break;
    case 'about': page = <AboutPage />; break;
    default: page = <OverviewPage problem={session.problem} result={session.result} stale={stale} error={error} running={running} onNavigate={navigate} onRun={run} />;
  }
  return <AppShell page={session.page} onNavigate={navigate} onReset={reset}>{page}</AppShell>;
}
