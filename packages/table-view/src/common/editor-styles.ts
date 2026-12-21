import type { CellPopoverOptions } from "./cell-renderer";

export const textEditorPopover = {
  align: "start",
  side: "bottom",
  sideOffset: (rect) => -rect.height,
  className:
    "max-h-[773px] min-h-[38px] w-60 overflow-visible backdrop-filter-none",
} satisfies CellPopoverOptions;

export const selectEditorPopover = {
  ...textEditorPopover,
  className:
    "max-h-[773px] min-h-[34px] w-75 overflow-visible backdrop-filter-none",
};

export const editorInputClassName =
  "max-h-[771px] min-h-9 border-none bg-transparent wrap-break-word whitespace-pre-wrap caret-texPri";
