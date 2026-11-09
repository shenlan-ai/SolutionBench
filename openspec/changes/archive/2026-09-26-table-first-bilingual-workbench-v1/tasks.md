# Tasks

## 1. Component Foundation

- [x] 1.1 Add HeroUI and Outfit dependencies; verify production build and package lock.
- [x] 1.2 Replace the shared resource table with HeroUI Table and Checkbox; verify selected-row behavior.
- [x] 1.3 Replace the Sheet implementation with a HeroUI Drawer adapter; verify focus, dismissal, and scrolling.

## 2. Table-First Pages

- [x] 2.1 Convert SolutionTemplate and EvaluationTemplate pages to table + row-selection + right Drawer.
- [x] 2.2 Convert Task, Dataset, Solution, BenchmarkPlan, and Run pages to table + right Drawer.
- [x] 2.3 Add bulk template export and multi-file JSON import; verify duplicates and selected-only export.

## 3. Bilingual UI

- [x] 3.1 Add the Chinese/English language provider and persistent language switch.
- [x] 3.2 Convert navigation, pages, forms, states, errors, and table copy to `t()`.
- [x] 3.3 Verify all translation keys are mapped with `node scripts/check-web-i18n.mjs`.

## 4. Verification

- [x] 4.1 Update unit and Playwright coverage for tables, drawers, bulk operations, language switching, and responsive layout.
- [x] 4.2 Refresh acceptance screenshots and evidence.
- [x] 4.3 Run `pnpm --dir apps/web test`, `pnpm --dir apps/web typecheck`, `pnpm --dir apps/web lint`, `pnpm --dir apps/web test:e2e`, and `go run ./packages/dev/cmd/solutionbench-dev verify`.
