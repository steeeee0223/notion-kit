import { readFileSync } from "node:fs";
import postcss from "postcss";

import type { RegistryItem } from "@notion-kit/validators";

const source = readFileSync(
  new URL("../../../../tooling/tailwind/theme.css", import.meta.url),
  "utf8",
);
const cssVars = {
  theme: {} as Record<string, string>,
  light: {} as Record<string, string>,
  dark: {} as Record<string, string>,
};

postcss.parse(source).each((block) => {
  if (block.type === "comment") return;
  let target: Record<string, string>;
  if (block.type === "atrule" && block.name === "theme") {
    target = cssVars.theme;
  } else if (block.type === "rule" && block.selector === ":root") {
    target = cssVars.light;
  } else if (block.type === "rule" && block.selector === ".dark") {
    target = cssVars.dark;
  } else {
    throw block.error("Unexpected theme block");
  }

  block.each((node) => {
    if (node.type === "comment") return;
    if (node.type !== "decl" || !node.prop.startsWith("--"))
      throw node.error("Expected a theme variable");
    if (node.prop === "--font-sans" || node.prop === "--font-mono") return;
    target[node.prop.slice(2)] = node.value;
  });
});

export const theme: RegistryItem = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  extends: "none",
  title: "Notion Theme",
  name: "notion-theme",
  type: "registry:style",
  dependencies: ["tailwind-merge", "clsx"],
  registryDependencies: ["utils"],
  cssVars,
  files: [],
};
