import fs from "node:fs";
import path from "node:path";

const root = path.resolve("apps/web/src");
const source = fs.readFileSync(path.join(root, "i18n.tsx"), "utf8");
const translated = new Set(
  [...source.matchAll(/^\s*"((?:\\.|[^"\\])*)"\s*:/gm)].map((match) =>
    JSON.parse(`"${match[1]}"`)
  )
);
const used = new Set();

for (const filePath of walk(root)) {
  const relative = path.relative(root, filePath).replaceAll("\\", "/");
  if (relative === "i18n.tsx" || /\.test\.[tj]sx?$/.test(relative)) continue;
  const contents = fs.readFileSync(filePath, "utf8");
  for (const match of contents.matchAll(/\bt\(\s*"((?:\\.|[^"\\])*)"\s*(?:,|\))/g)) {
    used.add(JSON.parse(`"${match[1]}"`));
  }
}

const missing = [...used].filter((key) => !translated.has(key)).sort();
if (missing.length > 0) {
  console.error(`Missing English translations (${missing.length}):`);
  for (const key of missing) console.error(key);
  process.exitCode = 1;
} else {
  console.log(`All ${used.size} Web translation keys are mapped.`);
}

function* walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) yield* walk(target);
    else if (/\.(ts|tsx)$/.test(entry.name)) yield target;
  }
}
