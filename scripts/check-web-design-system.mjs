#!/usr/bin/env node

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const webSource = join(root, "apps", "web", "src");
const webPackagePath = join(root, "apps", "web", "package.json");
const stylesPath = join(webSource, "styles.css");
const themePath = join(webSource, "theme.css");
const mainPath = join(webSource, "main.tsx");
const failures = [];
const targetSharedSources = [
  join(webSource, "ui.tsx"),
  join(webSource, "components", "shenlan-controls.tsx"),
  join(webSource, "components", "library-controls.tsx"),
  join(webSource, "components", "resource-table.tsx"),
  join(webSource, "components", "resource-deletion.tsx")
];
const legacyComponentDirectories = [
  join(webSource, "components", "ui"),
  join(webSource, "components", "animate-ui")
];

function sourceFiles(directory, extensions) {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    const stats = statSync(path);
    if (stats.isDirectory()) return sourceFiles(path, extensions);
    return extensions.some((extension) => path.endsWith(extension)) ? [path] : [];
  });
}

function fail(message) {
  failures.push(message);
}

const styles = readFileSync(stylesPath, "utf8");
const theme = readFileSync(themePath, "utf8");
const main = readFileSync(mainPath, "utf8");
const appShell = readFileSync(join(webSource, "AppShell.tsx"), "utf8");
const app = readFileSync(join(webSource, "App.tsx"), "utf8");
const workbench = readFileSync(join(webSource, "workbench.tsx"), "utf8");
const webPackage = JSON.parse(readFileSync(webPackagePath, "utf8"));
const requiredTokens = [
  "--ink",
  "--muted",
  "--paper",
  "--surface",
  "--surface-subtle",
  "--surface-hover",
  "--border",
  "--accent",
  "--accent-soft",
  "--success",
  "--warning",
  "--danger",
  "--font-sans",
  "--font-mono",
  "--radius-interactive",
  "--radius-interactive-circle"
];

for (const token of requiredTokens) {
  if (!new RegExp(`${token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*:`).test(theme)) {
    fail(`theme.css is missing required token ${token}`);
  }
}

if (!main.includes('import "./theme.css";')) {
  fail("main.tsx must import ./theme.css after the legacy stylesheet");
}

if (!main.includes('import "@shenlan/ui/styles.css";')) {
  fail("main.tsx must import the @shenlan/ui stylesheet");
}

if (!webPackage.dependencies?.["@shenlan/ui"]?.startsWith("file:")) {
  fail("apps/web/package.json must depend on the local @shenlan/ui package");
}

for (const legacyPackage of ["@heroui/react", "@base-ui/react", "@radix-ui/react-dialog"]) {
  if (webPackage.dependencies?.[legacyPackage]) {
    fail(`apps/web/package.json must not retain legacy dependency ${legacyPackage}`);
  }
}

if (!app.includes("<SlProvider") || !app.includes('surface="workbench"')) {
  fail("App.tsx must wrap the workbench with @shenlan/ui SlProvider");
}

if (!workbench.includes('data-page-region="table-catalog"')) {
  fail("workbench.tsx must expose the shared TableCatalog page region");
}

for (const rule of [
  ".table-catalog { display: grid; min-width: 0; gap: 16px; background: transparent !important; border: 0 !important; box-shadow: none !important; }",
  ".table-catalog > .resource-data-table { width: 100%; min-width: 0; }"
]) {
  if (!theme.includes(rule)) {
    fail(`theme.css is missing the transparent table catalog rule: ${rule}`);
  }
}

const primaryCatalogPages = [
  "TasksPage.tsx",
  "SolutionTemplatesPage.tsx",
  "EvaluationTemplatesPage.tsx",
  "DatasetsPage.tsx",
  "SolutionsPage.tsx",
  "PlansPage.tsx",
  "RunsPage.tsx",
  "SchedulesPage.tsx"
];

for (const filename of primaryCatalogPages) {
  const source = readFileSync(join(webSource, "pages", filename), "utf8");
  const catalogBlocks = [
    ...source.matchAll(/<TableCatalog\b[\s\S]*?<\/TableCatalog>/g)
  ];
  if (catalogBlocks.length !== 1) {
    fail(`${filename} must render exactly one shared TableCatalog`);
    continue;
  }
  const block = catalogBlocks[0][0];
  for (const banned of ["<WorkbenchSection", "resource-table-shell", "<h2"]) {
    if (block.includes(banned)) {
      fail(`${filename} must not wrap the primary table with ${banned}`);
    }
  }
}

if (
  !main.includes('dataset.inputModality ??= "keyboard"') ||
  !main.includes('"pointerdown"') ||
  !main.includes('dataset.inputModality = "pointer"') ||
  !main.includes('"keydown"') ||
  !main.includes('dataset.inputModality = "keyboard"')
) {
  fail("main.tsx must track pointer and keyboard input modality before focus moves");
}

if (appShell.includes("<TooltipContent>{t(item.label)}</TooltipContent>")) {
  fail("AppShell.tsx must not duplicate visible navigation labels in tooltips");
}

if (appShell.includes('className="rail-status"')) {
  fail("AppShell.tsx must not render the duplicated sidebar summary block");
}

if (appShell.includes('<small>{t("本地评测工作台")}</small>')) {
  fail("AppShell.tsx must not render a secondary sidebar brand subtitle");
}

if (!theme.includes("grid-template-columns: auto minmax(0, 1fr);")) {
  fail("theme.css must size the desktop sidebar track from the rendered native component");
}

if (/--sl-component-sidebar-width-(?:expanded|collapsed):/.test(theme)) {
  fail("theme.css must not override native SlSidebar width tokens");
}

if (theme.includes(".sidebar-brand-lockup") || styles.includes(".sidebar-brand-lockup")) {
  fail("project styles must not recreate the native SlSidebar brand lockup");
}

if ((appShell.match(/<SlSidebar\b/g) ?? []).length !== 1) {
  fail("AppShell.tsx must render exactly one native SlSidebar");
}

for (const rule of [
  "--divider:",
  "--radius-interactive: 7px;",
  "--radius-interactive-circle: 50%;",
  "--sl-component-fill",
  '[data-slot="textarea-surface"]',
  '[data-slot="select-surface"]',
  '[data-slot="sheet-surface"]',
  '[data-slot="table-scroller"]',
  '[data-slot="tabs-list"]',
  '[data-slot="badge"]',
  '[data-slot="field-label"]',
  'padding: 18px 20px 15px;',
  'padding: 16px 20px 20px;',
  "align-self: center;",
  "text-overflow: ellipsis;",
  ".selection-card:hover *",
  ".selection-card:hover small",
  '.motion-button[data-pending="true"]',
  '[data-slot="button-label"]',
  ".editor-step-actions > button { flex: 0 0 auto;",
  'html[data-input-modality="pointer"]',
  'html[data-input-modality="pointer"] :focus-visible',
  "--surface-hover"
]) {
  if (!theme.includes(rule)) {
    fail(`theme.css is missing design-system rule: ${rule}`);
  }
}

for (const [filename, source] of [
  ["styles.css", styles],
  ["theme.css", theme]
]) {
  for (const rule of [
    '[data-slot="table-search"]',
    '[data-slot="table-search-form"]',
    '[data-slot="table-search-trigger"]',
    '[data-slot="table-search-submit"]',
    '[data-slot="table-search-clear"]'
  ]) {
    if (source.includes(rule)) {
      fail(`${filename} must not add a project table-search skin: ${rule}`);
    }
  }
}

for (const [filename, source] of [
  ["styles.css", styles],
  ["theme.css", theme],
  ["AppShell.tsx", appShell]
]) {
  for (const retiredSelector of [
    ".app-rail",
    ".nav-link",
    ".nav-link-active",
    ".rail-collapse-toggle",
    ".rail-close",
    ".brand-lockup",
    ".search-field",
    ".library-search-field",
    ".file-picker-label",
    ".detail-ledger",
    ".resource-primary {",
    ".resource-primary >",
    ".resource-primary strong",
    ".resource-primary small",
    ".resource-icon,",
    ".resource-contract",
    ".resource-counts",
    ".resource-table-head",
    ".resource-table-row",
    ".resource-table-runs",
    ".resource-table-deferred {",
    ".resource-table-deferred-toolbar",
    ".resource-table-deferred-grid",
    ".resource-table-deferred-head",
    ".resource-table-deferred-cell",
    '[data-slot="table-search-form"]'
  ]) {
    if (source.includes(retiredSelector)) {
      fail(`${filename} retains retired selector ${retiredSelector}`);
    }
  }
}

if (
  !/html\[data-input-modality="pointer"\][\s\S]{0,500}input,[\s\S]{0,120}textarea,/u.test(
    theme
  )
) {
  fail("theme.css must suppress pointer focus box shadows on text inputs and textareas");
}

if (
  !/html\[data-input-modality="pointer"\][\s\S]{0,800}\[data-slot="search-field"\]:focus-within/u.test(
    theme
  )
) {
  fail("theme.css must suppress pointer focus halos on composite search fields");
}

for (const path of targetSharedSources) {
  if (!existsSync(path)) {
    fail(`${relative(root, path)} is missing from the @shenlan/ui adapter layer`);
    continue;
  }
  const source = readFileSync(path, "utf8");
  if (!source.includes('from "@shenlan/ui"')) {
    fail(`${relative(root, path)} must import @shenlan/ui`);
  }
}

for (const path of legacyComponentDirectories) {
  if (existsSync(path) && sourceFiles(path, [".ts", ".tsx"]).length > 0) {
    fail(`${relative(root, path)} must not retain the legacy component source`);
  }
}

const rawColorPattern = /#[0-9a-fA-F]{3,8}\b|rgba?\(|oklch\(/;
for (const file of sourceFiles(webSource, [".ts", ".tsx"])) {
  const source = readFileSync(file, "utf8");
  const legacyImport = source.match(
    /(?:from|import)\s+["'](?:@heroui\/|@base-ui\/|@radix-ui\/|\.{1,2}\/.*\/animate-ui\/|@\/components\/(?:ui|animate-ui)\/)/
  );
  if (legacyImport) {
    fail(`${relative(root, file)} imports the legacy component system: ${legacyImport[0]}`);
  }
  const match = source.match(rawColorPattern);
  if (match) {
    fail(
      `${relative(root, file)} contains raw color ${match[0]}; use a theme token instead`
    );
  }
}

const bannedCopy = [
  "DatasetVersion 不可变，新导入只创建新版本。",
  "当前显示 {shown} / {total} 个模板版本。点击名称查看详情。",
  "Plan 只引用具体 Solution revision，不直接引用模板。",
  "每个 Plan 保存规范快照；资源更新不会改变历史计划。",
  "Plan binding 会把指标定义解析为不可变快照。",
  "点击 Task 名称，在当前页面右侧查看数据契约和关联资源。",
  "选择一个运行后，证据在右侧抽屉中打开。"
];
for (const file of sourceFiles(join(webSource, "pages"), [".tsx"])) {
  const source = readFileSync(file, "utf8");
  for (const copy of bannedCopy) {
    if (source.includes(copy)) {
      fail(`${relative(root, file)} reintroduced redundant copy: ${copy}`);
    }
  }
}

const approvedSectionDescriptions = new Set([
  "只有同一 TaskRevision 的资源可以被新的 Plan 引用。",
  "已有运行继续引用原版本，新的导入不会覆盖历史数据。"
]);

for (const file of sourceFiles(join(webSource, "pages"), [".tsx"])) {
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(/<WorkbenchSection\b[\s\S]*?>/g)) {
    const block = match[0];
    if (!block.includes("description=")) continue;
    const description = block.match(/description=\{t\(\s*"([^"]+)"/);
    if (!description) {
      fail(
        `${relative(root, file)} uses an unrecognized WorkbenchSection description pattern`
      );
      continue;
    }
    if (!approvedSectionDescriptions.has(description[1])) {
      fail(
        `${relative(root, file)} uses an unapproved WorkbenchSection description: ${description[1]}`
      );
    }
  }
}

if (failures.length > 0) {
  console.error("Web design-system check failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("Web design-system checks passed.");
