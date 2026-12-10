import { useState } from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import { PageHeading, Panel, PrimaryButton, SecondaryButton, SectionHeading } from '../components/Shared';

export default function SetupPage({ problem, updateJob, addJob, removeJob, restoreSample, savedMessage, onRun, running, stale, error, validationErrors }) {
  const [editing, setEditing] = useState(false);
  const invalidTime = (job, machineIndex) => !Number.isFinite(Number(job.processingTime[machineIndex])) || Number(job.processingTime[machineIndex]) <= 0;
  const invalidRate = (job, machineIndex) => !Number.isFinite(Number(job.energyRate[machineIndex])) || Number(job.energyRate[machineIndex]) <= 0;
  return <div className="view setup-view">
    <PageHeading eyebrow="Jobs and machines" title="Define your workload" description="Every job runs on one machine. Jobs assigned to a machine run one after another, in the order shown." />
    <div className="setup-toolbar">
      <p>{savedMessage || 'Changes save automatically in this browser.'} <span>Machines stay fixed at three to keep the example easy to follow.</span></p>
      <div className="setup-actions"><SecondaryButton icon={RotateCcw} onClick={restoreSample}>Restore sample</SecondaryButton><SecondaryButton icon={Plus} onClick={addJob} disabled={problem.jobs.length >= 15}>Add job</SecondaryButton></div>
    </div>
    {stale && <div className="notice notice-warning">Your data or search settings changed. Run the scheduler again to refresh the saved results.</div>}
    {error && <div className="notice notice-error" role="alert">{error}</div>}
    <Panel className="job-table-panel">
      <SectionHeading title="Job processing data" subtitle="Time is measured in time units; energy rate is illustrative energy units per time unit." />
      <div className="compact-table-scroll">
        <table className="data-table job-table"><thead><tr><th>Job name</th>{problem.machines.map((machine) => <th key={machine.id} colSpan="2">{machine.name}<small>Processing time · Energy rate</small></th>)}<th aria-label="Actions" /></tr></thead>
          <tbody>{problem.jobs.map((job, jobIndex) => <tr key={job.id}>
            <td className="job-name-cell"><label className="sr-only" htmlFor={`name-${job.id}`}>Name for job {jobIndex + 1}</label><input id={`name-${job.id}`} className="job-name-input" aria-invalid={!job.name.trim()} value={job.name} maxLength={28} onFocus={() => setEditing(true)} onBlur={() => setEditing(false)} onChange={(event) => updateJob(jobIndex, 'name', event.target.value)} /></td>
            {problem.machines.map((machine, machineIndex) => <td className="job-values" colSpan="2" key={machine.id}>
              <div className="value-pair">
                <label><span className="sr-only">{job.name || `Job ${jobIndex + 1}`} on {machine.name}: processing time, time units</span><input aria-invalid={invalidTime(job, machineIndex)} inputMode="decimal" type="number" min="0.01" step="0.1" value={job.processingTime[machineIndex]} onFocus={() => setEditing(true)} onBlur={() => setEditing(false)} onChange={(event) => updateJob(jobIndex, 'processingTime', event.target.value, machineIndex)} />{invalidTime(job, machineIndex) && <small className="cell-error">Enter a positive time</small>}</label>
                <span className="value-divider">·</span>
                <label><span className="sr-only">{job.name || `Job ${jobIndex + 1}`} on {machine.name}: energy rate, units per time unit</span><input aria-invalid={invalidRate(job, machineIndex)} inputMode="decimal" type="number" min="0.01" step="0.1" value={job.energyRate[machineIndex]} onFocus={() => setEditing(true)} onBlur={() => setEditing(false)} onChange={(event) => updateJob(jobIndex, 'energyRate', event.target.value, machineIndex)} />{invalidRate(job, machineIndex) && <small className="cell-error">Enter a positive rate</small>}</label>
              </div>
            </td>)}
            <td className="row-action"><button className="icon-button" aria-label={`Remove ${job.name || `job ${jobIndex + 1}`}`} title="Remove job" onClick={() => removeJob(jobIndex)} disabled={problem.jobs.length <= 2}><Trash2 size={15}/></button></td>
          </tr>)}</tbody>
        </table>
      </div>
      <div className="table-help"><span>For example, a time of 4 and rate of 2.5 contributes 10 energy units.</span><span>{problem.jobs.length} jobs · 3 machines</span></div>
      {validationErrors.length > 0 && <div className="field-error" role="status">{validationErrors[0]}</div>}
      <div className="setup-footer"><span>{editing ? 'Editing data…' : 'Ready to run when your values are valid.'}</span><PrimaryButton onClick={onRun} disabled={running || validationErrors.length > 0}>{running ? 'Running…' : 'Run scheduler'}</PrimaryButton></div>
    </Panel>
  </div>;
}
