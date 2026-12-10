# Running and interpreting experiments

Start EcoSched with `cd frontend`, `npm install`, and `npm run dev`. Sample data is present on page load. Choose 5–15 tasks and 2–4 processors, then select Sample data or Randomize. Set population size, generation count, and mutation rate and run the GA.

The task matrix shows each task's duration and energy cost on each processor. After a run, click a point on the Pareto scatter plot or a row in the comparison table to inspect its task assignments and processor loads. The first and last schedules sorted by makespan tend toward the faster and lower-energy ends of the front; intermediate candidates show other trade-offs.

All values are generated or calculated in the browser. No measured experimental results are embedded in the project. A fixed data seed and GA seed make a run reproducible. Compare configurations by recording task/processor counts, population, generations, mutation rate, and seed. Generation minima are independent and can belong to different schedules.
