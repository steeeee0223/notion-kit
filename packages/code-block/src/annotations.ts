export const lineVariantsByPriority = [
  "highlighted",
  "added",
  "removed",
] as const;
export type CodeLineVariant = (typeof lineVariantsByPriority)[number];
export type CodeLineSelection = number | readonly [start: number, end: number];
export type CodeBlockAnnotations = Partial<
  Record<CodeLineVariant, readonly CodeLineSelection[]>
>;

export function lineAtOffset(code: string, offset: number, start = 0) {
  let line = 1;
  for (let i = start; i < offset; i++) if (code[i] === "\n") line++;
  return line;
}

export function lineVariants(
  annotations: CodeBlockAnnotations | undefined,
  count: number,
) {
  const lines = new Map<number, CodeLineVariant>();
  for (const variant of lineVariantsByPriority) {
    for (const range of annotations?.[variant] ?? []) {
      const [start, end] = typeof range === "number" ? [range, range] : range;
      if (!Number.isInteger(start) || !Number.isInteger(end)) continue;
      for (let i = Math.max(1, start); i <= Math.min(count, end); i++)
        lines.set(i, variant);
    }
  }
  return lines;
}

function compact(
  lines: Map<number, CodeLineVariant>,
): CodeBlockAnnotations | undefined {
  if (!lines.size) return;
  const result: Partial<Record<CodeLineVariant, CodeLineSelection[]>> = {};
  for (const [line, variant] of [...lines].sort(([a], [b]) => a - b)) {
    const ranges = (result[variant] ??= []);
    const last = ranges.at(-1);
    if (
      last !== undefined &&
      (typeof last === "number" ? last : last[1]) === line - 1
    ) {
      ranges[ranges.length - 1] = [
        typeof last === "number" ? last : last[0],
        line,
      ];
    } else ranges.push(line);
  }
  return result;
}

export function markLines(
  code: string,
  annotations: CodeBlockAnnotations | undefined,
  start: number,
  end: number,
  variant?: CodeLineVariant,
) {
  const count = code.split("\n").length;
  const lines = lineVariants(annotations, count);
  for (let i = Math.max(1, start); i <= Math.min(count, end); i++) {
    if (variant) lines.set(i, variant);
    else lines.delete(i);
  }
  return compact(lines);
}

export function moveAnnotations(
  before: string,
  after: string,
  annotations?: CodeBlockAnnotations,
  caret = after.length,
) {
  if (!annotations || before === after) return annotations;
  const oldLines = before.split("\n");
  const newLines = after.split("\n");
  const delta = newLines.length - oldLines.length;
  const moved = new Map<number, CodeLineVariant>();
  const oldCaret = caret - (after.length - before.length);
  const prefixLimit =
    delta > 0 &&
    oldCaret >= 0 &&
    (oldCaret === 0 || before[oldCaret - 1] === "\n")
      ? lineAtOffset(before, oldCaret) - 1
      : lineAtOffset(after, caret) - 1;
  let prefix = 0;
  while (
    prefix < prefixLimit &&
    prefix < oldLines.length &&
    oldLines[prefix] === newLines[prefix]
  )
    prefix++;
  let suffix = 0;
  while (
    suffix < Math.min(oldLines.length, newLines.length) - prefix &&
    oldLines.at(-1 - suffix) === newLines.at(-1 - suffix)
  )
    suffix++;
  for (const [line, variant] of lineVariants(annotations, oldLines.length)) {
    if (line <= prefix) moved.set(line, variant);
    else if (line > oldLines.length - suffix) moved.set(line + delta, variant);
    else if (line === prefix + 1 && line <= newLines.length - suffix)
      moved.set(line, variant);
  }
  return compact(moved);
}
