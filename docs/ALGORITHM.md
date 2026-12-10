# EcoSched algorithm

The GA lives in `frontend/src/ga.js`; the UI in `frontend/src/App.jsx` configures inputs, reports progress, and renders results.

1. Generate tasks and heterogeneous processors using a deterministic seeded pseudo-random generator. Sample mode uses fixed data; random mode uses a fresh seed shown in the interface.
2. Create a population of valid assignment chromosomes. Every task gene contains a processor index.
3. Evaluate every chromosome. Add task durations to the selected processor's load, take the maximum load as makespan, and sum the selected task/processor energy costs.
4. Apply pairwise Pareto comparisons to form non-dominated fronts. Calculate crowding distance within each front to preserve spread.
5. Choose parents with binary tournaments: lower Pareto rank wins; ties use higher crowding distance.
6. Apply one-point crossover with probability 0.85, then independently mutate each gene with the user-selected mutation rate.
7. Combine parents and offspring. Keep complete fronts in rank order. If the last available front overflows the requested population, keep its most widely spaced members by crowding distance. This is elitist environmental selection.
8. Repeat for the requested number of generations, reporting the current generation and independent best objective values.
9. Return unique chromosomes from the final first front, sorted by makespan for display.

Both objectives are minimized. A schedule dominates another when it is no worse in both measures and strictly better in at least one. The returned front is a GA approximation from the final population, not a certified global optimum.
