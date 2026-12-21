import { readFileSync, writeFileSync } from "node:fs";

const file = new URL("./theme.css", import.meta.url);
const css = readFileSync(file, "utf8");

function section(start, end) {
  const [before, rest, duplicate] = css.split(start);
  const parts = rest?.split(end);
  if (duplicate !== undefined || parts?.length !== 2) {
    throw new Error(`Expected one section from ${start} to ${end}`);
  }
  return { content: parts[0], offset: before.length + start.length };
}

const tokens = section("/* Color tokens */", "/* End color tokens */");
const generated = section(
  "/* Generated colors. Run pnpm theme:gen to update. */",
  "/* End generated colors */",
);

const names = new Set();
for (const [, name] of tokens.content
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .matchAll(/--nk-([\w-]+)\s*:/g)) {
  if (names.has(name)) throw new Error(`Duplicate color token --nk-${name}`);
  names.add(name);
}
if (!names.size) throw new Error("No color tokens found");

const mappings = Array.from(
  names,
  (name) => `  --color-${name}: var(--nk-${name});`,
);
const output = `\n${mappings.join("\n")}\n  `;
if (generated.content !== output) {
  if (process.argv.includes("--check")) {
    throw new Error("Color mappings are stale. Run pnpm theme:gen.");
  }
  writeFileSync(
    file,
    css.slice(0, generated.offset) +
      output +
      css.slice(generated.offset + generated.content.length),
  );
}
