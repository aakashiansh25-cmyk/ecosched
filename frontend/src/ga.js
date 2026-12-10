// A compact NSGA-II-style search for assigning independent jobs to machines.
export const SAMPLE_PROBLEM = {
  machines: [{ id: 'M1', name: 'Machine 1' }, { id: 'M2', name: 'Machine 2' }, { id: 'M3', name: 'Machine 3' }],
  jobs: [
    { id: 'J1', name: 'Job 1', processingTime: [3, 4, 5], energyRate: [5, 2.5, 1.5] },
    { id: 'J2', name: 'Job 2', processingTime: [5, 6, 4], energyRate: [5, 2.2, 1.8] },
    { id: 'J3', name: 'Job 3', processingTime: [2, 3, 4], energyRate: [5.2, 2.4, 1.4] },
    { id: 'J4', name: 'Job 4', processingTime: [7, 8, 6], energyRate: [4.8, 2.1, 1.7] },
    { id: 'J5', name: 'Job 5', processingTime: [4, 5, 5], energyRate: [5.1, 2.3, 1.6] },
  ],
};

export const DEFAULT_CONFIG = { populationSize: 40, generations: 60, mutationRate: 0.12, seed: 19 };

export function evaluate(genes, problem) {
  const machineTimes = problem.machines.map(() => 0);
  let totalEnergy = 0;
  genes.forEach((machineIndex, jobIndex) => {
    const job = problem.jobs[jobIndex];
    const duration = Number(job.processingTime[machineIndex]);
    machineTimes[machineIndex] += duration;
    totalEnergy += duration * Number(job.energyRate[machineIndex]);
  });
  return { energy: totalEnergy, makespan: Math.max(0, ...machineTimes), machineTimes };
}

export function dominates(a, b) {
  return a.energy <= b.energy && a.makespan <= b.makespan &&
    (a.energy < b.energy || a.makespan < b.makespan);
}

export function nonDominatedSort(population) {
  const dominated = population.map(() => []);
  const dominationCount = population.map(() => 0);
  const fronts = [[]];
  for (let a = 0; a < population.length; a += 1) {
    for (let b = a + 1; b < population.length; b += 1) {
      if (dominates(population[a].fitness, population[b].fitness)) {
        dominated[a].push(b); dominationCount[b] += 1;
      } else if (dominates(population[b].fitness, population[a].fitness)) {
        dominated[b].push(a); dominationCount[a] += 1;
      }
    }
    if (dominationCount[a] === 0) fronts[0].push(a);
  }
  for (let level = 0; fronts[level]?.length; level += 1) {
    const next = [];
    for (const a of fronts[level]) for (const b of dominated[a]) {
      dominationCount[b] -= 1;
      if (dominationCount[b] === 0) next.push(b);
    }
    if (next.length) fronts.push(next);
  }
  return fronts;
}

export function crowdingDistance(population, front) {
  const distance = new Map(front.map((index) => [index, 0]));
  if (front.length <= 2) {
    front.forEach((index) => distance.set(index, Infinity));
    return distance;
  }
  for (const objective of ['energy', 'makespan']) {
    const sorted = [...front].sort((a, b) => population[a].fitness[objective] - population[b].fitness[objective]);
    distance.set(sorted[0], Infinity);
    distance.set(sorted.at(-1), Infinity);
    const low = population[sorted[0]].fitness[objective];
    const high = population[sorted.at(-1)].fitness[objective];
    if (high === low) continue;
    for (let i = 1; i < sorted.length - 1; i += 1) {
      const previous = population[sorted[i - 1]].fitness[objective];
      const next = population[sorted[i + 1]].fitness[objective];
      distance.set(sorted[i], distance.get(sorted[i]) + (next - previous) / (high - low));
    }
  }
  return distance;
}

function rank(population) {
  const fronts = nonDominatedSort(population);
  const rankByIndex = new Array(population.length);
  const crowdingByIndex = new Array(population.length).fill(0);
  fronts.forEach((front, level) => {
    const distances = crowdingDistance(population, front);
    front.forEach((index) => { rankByIndex[index] = level; crowdingByIndex[index] = distances.get(index); });
  });
  return { fronts, rankByIndex, crowdingByIndex };
}

export async function runGeneticAlgorithm(problem, config, onProgress = () => {}) {
  let state = (Number(config.seed) >>> 0) || 1;
  const random = () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const machineCount = problem.machines.length;
  const createCandidate = (genes) => ({ genes, fitness: evaluate(genes, problem) });
  let population = Array.from({ length: config.populationSize }, () => createCandidate(
    problem.jobs.map(() => Math.floor(random() * machineCount)),
  ));
  const history = [];

  for (let generation = 1; generation <= config.generations; generation += 1) {
    const currentRank = rank(population);
    const tournament = () => {
      const a = Math.floor(random() * population.length);
      const b = Math.floor(random() * population.length);
      if (currentRank.rankByIndex[a] !== currentRank.rankByIndex[b]) {
        return population[currentRank.rankByIndex[a] < currentRank.rankByIndex[b] ? a : b];
      }
      return population[currentRank.crowdingByIndex[a] >= currentRank.crowdingByIndex[b] ? a : b];
    };
    const children = [];
    while (children.length < config.populationSize) {
      const first = tournament().genes;
      const second = tournament().genes;
      const genes = [...first];
      if (genes.length > 1 && random() < 0.85) {
        const cut = 1 + Math.floor(random() * (genes.length - 1));
        for (let i = cut; i < genes.length; i += 1) genes[i] = second[i];
      }
      for (let i = 0; i < genes.length; i += 1) {
        if (random() < config.mutationRate) {
          const shift = 1 + Math.floor(random() * (machineCount - 1));
          genes[i] = (genes[i] + shift) % machineCount;
        }
      }
      children.push(createCandidate(genes));
    }

    // Environmental selection from parents plus offspring preserves elites.
    const combined = [...population, ...children];
    const fronts = nonDominatedSort(combined);
    const survivors = [];
    for (const front of fronts) {
      if (survivors.length + front.length <= config.populationSize) {
        survivors.push(...front.map((index) => combined[index]));
      } else {
        const distances = crowdingDistance(combined, front);
        const remaining = config.populationSize - survivors.length;
        survivors.push(...[...front].sort((a, b) => distances.get(b) - distances.get(a))
          .slice(0, remaining).map((index) => combined[index]));
        break;
      }
    }
    population = survivors;
    const currentFront = rank(population).fronts[0].map((index) => population[index]);
    history.push({
      generation,
      bestEnergy: Math.min(...population.map((item) => item.fitness.energy)),
      bestMakespan: Math.min(...population.map((item) => item.fitness.makespan)),
      paretoCount: currentFront.length,
    });
    onProgress(generation, config.generations);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  const finalPopulation = rank(population);
  const unique = new Map();
  finalPopulation.fronts[0].forEach((index) => {
    const candidate = population[index];
    unique.set(candidate.genes.join(','), candidate);
  });
  return {
    pareto: [...unique.values()].sort((a, b) => a.fitness.energy - b.fitness.energy),
    history,
  };
}
