#!/usr/bin/env node

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const webSource = join(root, "apps", "web", "src");
const themePath = join(webSource, "theme.css");
const mainPath = join(webSource, "main.tsx");
const failures = [];
const circularSharedSources = [
  join(webSource, "components", "ui", "button.tsx"),
  join(webSource, "components", "animate-ui", "components", "buttons", "button.tsx"),
  join(webSource, "components", "ui", "input.tsx"),
  join(webSource, "components", "ui", "select.tsx"),
  join(webSource, "components", "ui", "tabs.tsx"),
  join(webSource, "components", "animate-ui", "components", "animate", "tabs.tsx"),
  join(webSource, "components", "ui", "toggle.tsx"),
  join(webSource, "components", "ui", "toggle-group.tsx")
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
  "--radius-interactive: 999px;",
  "--radius-interactive-circle: 50%;",
  "padding: 18px 20px 15px;",
  "padding: 16px 20px 20px;",
  "padding: 16px 16px 13px;",
  ".library-select .select__trigger .select__value",
  ".library-search-field .search-field__group input:focus-visible",
  ".library-search-field .search-field__group .search-field__clear-button:focus-visible",
  "align-self: center;",
  "text-overflow: ellipsis;",
  ".resource-data-table tbody tr:hover *",
  ".resource-data-table tbody tr:hover .template-source-badge",
  ".nav-link:hover *",
  ".selection-card:hover *",
  ".selection-card:hover small",
  ".button-pending-spinner",
  '[data-pending-mode="icon"][data-pending="true"]',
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

for (const path of circularSharedSources) {
  const source = readFileSync(path, "utf8");
  if (!source.includes("rounded-full")) {
    fail(`${relative(root, path)} must keep circular-first shared control geometry`);
  }
}

const textarea = readFileSync(join(webSource, "components", "ui", "textarea.tsx"), "utf8");
if (!textarea.includes("rounded-[14px]")) {
  fail("textarea.tsx must keep compact multiline geometry instead of a pill");
}

const checkbox = readFileSync(join(webSource, "components", "ui", "checkbox.tsx"), "utf8");
if (!checkbox.includes("rounded-[4px]")) {
  fail("checkbox.tsx must preserve square selection semantics");
}

const rawColorPattern = /#[0-9a-fA-F]{3,8}\b|rgba?\(|oklch\(/;
for (const file of sourceFiles(webSource, [".ts", ".tsx"])) {
  const source = readFileSync(file, "utf8");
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
