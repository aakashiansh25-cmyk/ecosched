# Mathematical model

For `n` tasks and `m` processors, task `i` has work `w_i` (work units). Processor `j` has speed `s_j` (work units/second) and active power `p_j` (watts). `x_i` is the processor assigned to task `i`.

Task execution time on processor `j` is `t_ij = w_i / s_j` seconds. Processor load is `L_j = Σ(i:x_i=j) t_ij`, and schedule makespan is `C_max = max_j L_j` seconds.

Task/processor energy is `e_ij = t_ij p_j q_ij` joules, where EcoSched defines `q_ij = 0.92 + (((7i + 3j) mod 9) / 100)` using zero-based task and processor indices. Total energy is `E = Σ_i e_(i,x_i)` joules.

The objectives are `minimize C_max` and `minimize E`. Workload and processor values are synthetic. The model assumes independent non-preemptive tasks, serial execution on each processor, parallel execution across processors, and no idle energy, communication, or setup costs.
