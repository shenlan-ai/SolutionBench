#!/usr/bin/env node

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const webSource = join(root, "apps", "web", "src");
const webPackagePath = join(root, "apps", "web", "package.json");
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

const theme = readFileSync(themePath, "utf8");
const main = readFileSync(mainPath, "utf8");
const appShell = readFileSync(join(webSource, "AppShell.tsx"), "utf8");
const app = readFileSync(join(webSource, "App.tsx"), "utf8");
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

if (!theme.includes("grid-template-columns: 200px minmax(0, 1fr);")) {
  fail("theme.css must keep the desktop sidebar compact at 200px");
}

if (!theme.includes("width: min(264px, 88vw) !important;")) {
  fail("theme.css must bound the mobile navigation drawer");
}

for (const rule of [
  "--divider:",
  "--radius-interactive: 7px;",
  "--radius-interactive-circle: 50%;",
  "--sl-component-fill",
  '[data-slot="input-surface"]',
  '[data-slot="textarea-surface"]',
  '[data-slot="select-surface"]',
  '[data-slot="sheet-surface"]',
  '[data-slot="table-scroller"]',
  '[data-slot="tabs-list"]',
  '[data-slot="badge"]',
  'padding: 18px 20px 15px;',
  'padding: 16px 20px 20px;',
  "align-self: center;",
  "text-overflow: ellipsis;",
  ".resource-data-table tbody tr:hover *",
  ".resource-data-table tbody tr:hover .template-source-badge",
  ".nav-link:hover *",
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

if (
  !/html\[data-input-modality="pointer"\][\s\S]{0,500}input,[\s\S]{0,120}textarea,/u.test(
    theme
  )
) {
  fail("theme.css must suppress pointer focus box shadows on text inputs and textareas");
}

if (
  !/html\[data-input-modality="pointer"\][\s\S]{0,800}\.library-search-field:focus-within/u.test(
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
