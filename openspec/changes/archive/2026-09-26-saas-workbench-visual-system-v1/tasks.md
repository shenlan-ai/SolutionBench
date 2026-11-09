# Tasks

## 1. Design Tokens And Shell

- [x] 1.1 Replace the Web color, radius, spacing, and typography tokens with the neutral SaaS baseline; verify source contains no green-tinted dashboard tokens.
- [x] 1.2 Refine the application shell, toolbar, navigation, status summary, and skip link; verify keyboard focus and 1024/1440px layout.

## 2. Shared Components

- [x] 2.1 Flatten `WorkbenchSection`, pipeline, catalog, detail metadata, and form grouping from cards into information bands or rows; verify desktop and mobile screenshots.
- [x] 2.2 Standardize buttons, inputs, badges, loading, empty, error, disabled, and focus states; verify unit tests and accessible names.
- [x] 2.3 Replace non-functional motion and hover layout changes with short action feedback and reduced-motion handling; verify no section entrance animation remains.

## 3. Page Coverage

- [x] 3.1 Refine Overview, Tasks, Solution Templates, Evaluation Templates, and Datasets at desktop and mobile widths; verify no page-level horizontal overflow.
- [x] 3.2 Refine Solutions, Plans, Runs, Task Detail, Results, Review, and authoring sheets at desktop and mobile widths; verify primary actions remain visible.
- [x] 3.3 Add or update automated checks for 375/768/1024/1440px, 200% text scaling approximation, long content, and table-internal scrolling.

## 4. Verification And Evidence

- [x] 4.1 Capture screenshots for Overview, resource catalog, authoring sheet, and results at representative desktop and mobile widths.
- [x] 4.2 Update acceptance registry, traceability, and evidence with the neutral SaaS visual criterion and screenshot paths.
- [x] 4.3 Run `pnpm --dir apps/web test`, `pnpm --dir apps/web typecheck`, `pnpm --dir apps/web lint`, `pnpm --dir apps/web test:e2e`, and `go run ./packages/dev/cmd/solutionbench-dev verify`.
