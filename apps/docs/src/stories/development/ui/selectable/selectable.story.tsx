import { lazy } from "react";

import { defineStory } from "@/lib/story";

const Blocks = lazy(() => import("@notion-kit/registry/selectable-blocks"));
const path = "/story/development/ui/selectable/selectable";

export const Select = defineStory({
  Component: lazy(() => import("@notion-kit/registry/selectable-grid")),
  displayName: "Select",
  args: { initial: { contain: false, showMarquee: true } },
  frame: { src: `${path}/Select`, height: 440 },
});
export const NestedTree = defineStory({
  Component: Blocks,
  displayName: "Nested tree",
  args: { initial: { multiColumn: false, showPreview: true } },
  frame: { src: `${path}/NestedTree`, height: 640 },
});
export const MultiColumnBlocks = defineStory({
  Component: Blocks,
  displayName: "Multi-column blocks",
  args: { initial: { multiColumn: true, showPreview: true } },
  frame: { src: `${path}/MultiColumnBlocks`, height: 560 },
});
