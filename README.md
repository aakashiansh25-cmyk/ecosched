# EcoSched

EcoSched is a small, explainable college mini-project that assigns independent jobs to machines. Its seeded multi-objective genetic algorithm searches for schedules that balance total energy use and completion time (makespan). It is an educational demo, not an industrial scheduler.

## Run locally

Requirements: Node.js 18 or newer and npm.

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). To make a production build, run `npm run build` from `frontend/`.

## What the app does

- **Overview:** a processor-flow illustration, workload summary, latest results, and run status.
- **Problem Setup:** edit job names, processing times, and energy rates; add or remove jobs; restore the sample. Data saves to local storage. This demo keeps three machines fixed.
- **Genetic Algorithm:** set population size, generation count, mutation rate, and a reproducible random seed. Invalid values are rejected before a run.
- **Optimization Results:** inspect the interactive Pareto scatter plot, compare the energy-best and time-best schedules, view machine assignments, and export the front as CSV.
- **Algorithm Playground:** run three real seeded experiments (baseline, longer search, higher mutation) on the current workload and compare their final Pareto fronts.
- **About Project:** review the encoding, objectives, NSGA-II-style selection, worked example, and assumptions.

Changing a job or GA setting marks the previous result as stale. Run the scheduler again to refresh it. The latest project data and results stay in this browser profile; no account, database, API, or external service is used.

## Scheduling model

Each job is assigned to exactly one machine. Jobs assigned to the same machine run sequentially in input order for display. There are no precedence constraints, idle gaps, or setup times.

For job `i` assigned to machine `m`:

```text
jobEnergy(i, m) = processingTime(i, m) × energyRate(i, m)
totalEnergy = sum(jobEnergy for all jobs)
machineCompletion(m) = sum(processingTime(i, m) for jobs assigned to m)
makespan = max(machineCompletion(m) for all machines)
```

Energy uses illustrative units per time unit; it is not a physical or calibrated estimate. Completion time uses the editable time units. Both objectives are minimized. Since jobs are independent and there are no idle periods, machine completion time depends on the sum of durations assigned to that machine. Display order does not affect this model.

## Genetic algorithm

A candidate is an integer vector with one gene per job. Each gene stores the machine index assigned to that job. For example, `[0, 1, 0]` assigns jobs 1 and 3 to Machine 1 and job 2 to Machine 2 (machine indices start at zero).

The implementation in `frontend/src/ga.js` follows an NSGA-II-style loop:

1. Initialize a population of valid random assignment vectors.
2. Evaluate each candidate's energy and makespan separately.
3. Sort candidates into Pareto fronts by non-dominated sorting.
4. Calculate crowding distance within each front to preserve spread.
5. Choose parents with binary tournaments using rank, then crowding distance.
6. Create offspring with one-point crossover and per-gene mutation.
7. Combine parents and offspring, then use elitist environmental selection to keep the next population.
8. Return unique assignments from the final first front.

Candidate A dominates B if A is no worse in both objectives and strictly better in at least one. Schedules that trade energy for time do not dominate one another, so the result can contain multiple answers. The seeded pseudo-random generator makes a run repeatable for the same data, settings, and seed. The returned front is the best found in the final population, not a global optimality proof.

## Project structure

```text
frontend/
  src/
    App.jsx                 Shared app state, validation, persistence, run flow
    ga.js                   Sample data, objective evaluation, NSGA-II-style GA
    components/             Navigation shell and reusable UI pieces
    pages/                  Overview, Problem Setup, GA, Results, Playground, About
    style.css               Responsive Midnight Lab design system
README.md                   Setup, model, algorithm, usage, and viva notes
```

The app uses React and Vite, Recharts for the Pareto plot, and Lucide React for small line icons. Local storage is used only to save the current project in the browser.

## Using the app

1. Open **Problem Setup** and edit a job name, processing time, or energy rate. Each machine's pair is shown as `time · rate`.
2. Add or remove jobs as needed. At least two and at most fifteen jobs are supported. Restore sample returns to the five-job example.
3. Open **Genetic Algorithm** and choose the population (10–150), generations (5–250), mutation rate (0–1), and seed (0–999999).
4. Run the scheduler. Progress updates by generation, and the app opens **Optimization Results** when finished.
5. Select a chart point or table row to inspect the assignments. Use **Export CSV** to download the Pareto schedules.
6. Open **Algorithm Playground** to compare real results from controlled changes to generation count and mutation rate.

The default sample has five jobs and three machines with deliberately different time/energy trade-offs. Edit it directly in `frontend/src/ga.js` to create another starting dataset.

## Assumptions and limitations

- Jobs are independent, non-preemptive, and assigned to one of three fixed machines.
- Each machine processes its assigned jobs sequentially. Display order follows the job table.
- There are no precedence constraints, setup times, deadlines, failures, idle energy, or changing energy prices.
- This small search is stochastic, bounded by its population and generation settings, and may miss parts of the true Pareto front.
- Data persistence is local to one browser profile and is not a backup or sync service.

## Viva preparation

**What is a genetic algorithm?**  
A search method that evolves a population of candidate solutions using selection, crossover, and mutation.

**What does each gene represent here?**  
The machine index assigned to one job.

**Why is this multi-objective?**  
The app minimizes total energy and makespan, and improving one can worsen the other.

**What is Pareto dominance?**  
A schedule dominates another if it is no worse in either objective and strictly better in at least one.

**Why can the output contain several schedules?**  
Non-dominated schedules can make different energy/time trade-offs, so none is universally best.

**What do crossover and mutation do?**  
Crossover swaps parts of two parent assignment vectors; mutation changes a job's machine assignment.

**What is makespan?**  
The largest total processing time among all machines.

**How is energy calculated?**  
For each job it is processing time times the energy rate on its assigned machine; total energy is the sum across jobs.

**What assumptions simplify the mini-project?**  
Jobs are independent, machines work sequentially without overlap, and setup, idle, failure, and deadline effects are omitted.

**What would you improve next?**  
One reasonable extension is precedence constraints with a model that represents both job assignment and order.

## Troubleshooting

- **`npm` or `node` not found:** install Node.js and reopen the terminal so the commands are on `PATH`.
- **Dependencies missing:** run `npm install` inside `frontend/`.
- **Port 5173 is occupied:** start Vite with `npm run dev -- --port 5174`, then open the URL it prints.
- **Results say they need rerunning:** this is expected after changing any job data or GA setting; run the scheduler again.
- **A run is rejected:** check the inline validation message. Times and energy rates must be positive; job count and GA values must stay within their displayed ranges.
