import type { ShikiTransformer } from "shiki";

import { cn } from "@notion-kit/cn";

import type { CodeLineVariant } from "../annotations";

export function createWrapTransformer(enabled?: boolean): ShikiTransformer {
  return {
    name: "wrap-code",
    pre(node) {
      this.addClassToHast(
        node,
        cn(
          "m-0 bg-transparent! p-0 font-[inherit] leading-[inherit]",
          enabled && "wrap-anywhere break-all whitespace-pre-wrap",
        ),
      );
    },
    code(node) {
      this.addClassToHast(
        node,
        cn("block font-[inherit]", enabled && "break-all whitespace-pre-wrap"),
      );
    },
  };
}

export function createLineTransformer(
  lines: ReadonlyMap<number, CodeLineVariant>,
  numbered: boolean,
): ShikiTransformer {
  return {
    name: "line-annotations",
    code(node) {
      // Block lines provide their own breaks, including empty lines.
      node.children = node.children.filter((child) => child.type !== "text");
    },
    line(node, index) {
      const variant = lines.get(index);
      const marker =
        variant === "added" ? "+" : variant === "removed" ? "−" : "";
      node.properties["data-variant"] = variant;
      node.properties["data-label"] = numbered
        ? String(index) + " " + (marker || " ")
        : marker;
      this.addClassToHast(
        node,
        cn(
          "relative block min-h-lh before:absolute before:right-full before:mr-[1ch] before:whitespace-pre before:text-texSec before:content-[attr(data-label)] before:select-none",
          variant === "added" &&
            "bg-green-500/15 before:text-green-600 dark:before:text-green-400",
          variant === "removed" &&
            "bg-red-500/15 before:text-red-600 dark:before:text-red-400",
          variant === "highlighted" && "bg-amber-500/20",
        ),
      );
    },
  };
}
