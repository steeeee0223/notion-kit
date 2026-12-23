import { Icon } from "@notion-kit/icons";
import {
  Button,
  Popover,
  PopoverContent,
  Separator,
  TooltipPreset,
  TooltipProvider,
} from "@notion-kit/ui/primitives";

import type { CodeLineVariant } from "./annotations";
import { lineAtOffset } from "./annotations";
import { useCodeBlock } from "./code-block-provider";

const actions = [
  {
    variant: "highlighted",
    label: "Highlight",
    icon: <Icon.PaintBrush className="fill-amber-600 dark:fill-amber-400" />,
  },
  {
    variant: "added",
    label: "Added",
    icon: <Icon.Plus className="fill-green-600 dark:fill-green-400" />,
  },
  {
    variant: "removed",
    label: "Removed",
    icon: <Icon.Minus className="fill-red-600 dark:fill-red-400" />,
  },
] as const;

// Textarea selections expose offsets but no geometry. Measure the matching
// text in the Shiki layer, which shares the editor's wrapping and scroll.
function selectionRect(line: Element, start: number, end: number) {
  const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  range.selectNodeContents(line);
  let offset = 0;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const next = offset + (node.textContent?.length ?? 0);
    if (start >= offset && start < next) range.setStart(node, start - offset);
    if (end <= next) {
      range.setEnd(node, end - offset);
      break;
    }
    offset = next;
  }
  return firstRowRect(range.getClientRects()) ?? line.getBoundingClientRect();
}

function firstRowRect(rects: DOMRectList) {
  let first: DOMRect | undefined;
  let left = Infinity;
  let right = -Infinity;
  for (const rect of rects) {
    if (rect.width <= 0) continue;
    first ??= rect;
    if (rect.top >= first.bottom) continue;
    left = Math.min(left, rect.left);
    right = Math.max(right, rect.right);
  }
  if (!first) return;
  return new DOMRect(left, first.top, right - left, first.height);
}

export function getSelection(
  editor: HTMLTextAreaElement,
  highlight: HTMLSpanElement | null,
) {
  const { selectionStart: start, selectionEnd: end, value } = editor;
  if (start === end) return;
  const first = lineAtOffset(value, start);
  const last = first + lineAtOffset(value, end - 1, start) - 1;
  const base = start === 0 ? 0 : value.lastIndexOf("\n", start - 1) + 1;
  return {
    first,
    last,
    editor,
    anchor: {
      contextElement: editor,
      getBoundingClientRect() {
        const line = highlight?.querySelector("code")?.children[first - 1];
        return line?.getClientRects().length
          ? selectionRect(line, start - base, end - base)
          : editor.getBoundingClientRect();
      },
    },
  };
}

interface Props {
  selection: NonNullable<ReturnType<typeof getSelection>>;
  onClose: () => void;
}

export function AnnotationPopover({ selection, onClose }: Props) {
  const { store } = useCodeBlock();
  const { first, last, editor, anchor } = selection;
  const apply = (variant?: CodeLineVariant) => {
    store.annotate(first, last, variant);
    editor.focus({ preventScroll: true });
    editor.setSelectionRange(editor.selectionEnd, editor.selectionEnd);
    onClose();
  };
  return (
    <Popover
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <PopoverContent
        anchor={anchor}
        side="top"
        sideOffset={8}
        collisionPadding={8}
        initialFocus={false}
        aria-label="Line annotations"
        className="flex w-fit items-center gap-0.5 p-1"
        onKeyDownCapture={(event) => {
          if (event.key === "Escape") {
            editor.focus({ preventScroll: true });
            onClose();
          }
        }}
        onMouseDown={(event) => event.preventDefault()}
      >
        <TooltipProvider>
          {actions.map(({ variant, label, icon }) => (
            <TooltipPreset key={variant} description={label} side="top">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={label}
                onClick={() => apply(variant)}
              >
                {icon}
              </Button>
            </TooltipPreset>
          ))}
        </TooltipProvider>
        <Separator orientation="vertical" className="mx-1 my-1.5" />
        <Button type="button" variant="ghost" size="xs" onClick={() => apply()}>
          Clear
        </Button>
      </PopoverContent>
    </Popover>
  );
}
