import type { components } from "./generated/contracts";
import type { Task, Dataset, Solution, Run, BenchmarkPlan, PlanExecution } from "./types";

type Assert<T extends true> = T;
type ScalarCompatibility<View, Wire> = {
  [Key in keyof View]-?: NonNullable<View[Key]> extends object ? true :
    Key extends keyof Wire ? NonNullable<View[Key]> extends NonNullable<Wire[Key]> ? true : false : false
}[keyof View];
type Compatible<View, Wire> = false extends ScalarCompatibility<View, Wire> ? false : true;

// UI projections may omit wire fields, but names and scalar domains must match the contract.
export type ContractChecks = [
  Assert<Compatible<Task, components["schemas"]["Task"]>>,
  Assert<Compatible<Dataset, components["schemas"]["Dataset"]>>,
  Assert<Compatible<Solution, components["schemas"]["Solution"]>>,
  Assert<Compatible<Run, components["schemas"]["Run"]>>,
  Assert<Compatible<BenchmarkPlan, components["schemas"]["BenchmarkPlan"]>>,
  Assert<Compatible<PlanExecution, components["schemas"]["PlanExecution"]>>
];
