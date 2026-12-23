import React, { useCallback, useRef, useState } from "react";

import { cn } from "@notion-kit/cn";

import { AnnotationPopover, getSelection } from "./annotation-popover";
import { lineAtOffset } from "./annotations";
import { useCodeBlock } from "./code-block-provider";
import { MermaidPreview } from "./mermaid-preview";

export function CodeBlockContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const { state, store, readonly, annotatable } = useCodeBlock();
  const [selection, setSelection] = useState<ReturnType<typeof getSelection>>();
  const gutter = state.lineNumbers
    ? String(lineAtOffset(state.code, state.code.length)).length + 3
    : state.annotations
      ? 2
      : 0;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);

  // Sync scroll between textarea and highlighted code
  const syncScroll = useCallback(() => {
    if (!highlightRef.current || !textareaRef.current) return;
    const preEl = highlightRef.current.querySelector("pre");
    if (!preEl) return;
    preEl.scrollLeft = textareaRef.current.scrollLeft;
    preEl.scrollTop = textareaRef.current.scrollTop;
  }, []);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    store.updateCode(e.target.value, e.target.selectionStart);
    setSelection(undefined);
    // Sync scroll after input
    requestAnimationFrame(syncScroll);
  };

  // Common font styles for both textarea and highlighted code
  const fontStyle: React.CSSProperties = {
    fontFamily:
      'SFMono-Regular, Menlo, Consolas, "PT Mono", "Liberation Mono", Courier, monospace',
    tabSize: 2,
    lineHeight: 1.5,
  };

  return (
    <div
      data-slot="code-block-content"
      className={cn(
        "h-full rounded-lg bg-[rgba(66,35,3,.031)] p-[22px] dark:bg-bacSecTra",
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          "flex py-3",
          // In normal mode: horizontal scroll; in wrap mode: hidden overflow to constrain width
          state.wrap ? "overflow-hidden" : "overflow-x-auto",
        )}
      >
        {/* Container for overlay pattern */}
        <div
          className={cn(
            "relative min-h-[1em] shrink grow text-start text-[85%] text-texPri",
            // In wrap mode: constrain width so content wraps
            state.wrap && "min-w-0",
          )}
          style={{ ...fontStyle, marginInlineStart: gutter + "ch" }}
        >
          {/* Highlighted code display - wrap styles applied via Shiki transformer */}
          <span
            ref={highlightRef}
            aria-hidden={!readonly}
            className={readonly ? undefined : "pointer-events-none"}
            dangerouslySetInnerHTML={{ __html: state.html }}
          />

          {/* Editable textarea overlay */}
          {!readonly && (
            <textarea
              ref={textareaRef}
              wrap={state.wrap ? "soft" : "off"}
              value={state.code}
              onChange={handleInput}
              onScroll={syncScroll}
              onKeyDown={(e) => {
                if (e.key === "Escape") setSelection(undefined);
              }}
              onSelect={(e) => {
                if (!annotatable) return;
                setSelection(
                  getSelection(e.currentTarget, highlightRef.current),
                );
              }}
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="off"
              autoComplete="off"
              aria-label="Code editor"
              className={cn(
                "absolute inset-0 size-full resize-none bg-transparent p-[inherit] text-transparent caret-texPri focus-visible:outline-none",
                state.wrap &&
                  "overflow-hidden wrap-anywhere break-all whitespace-pre-wrap",
              )}
              style={fontStyle}
            />
          )}
        </div>
      </div>

      {annotatable && !readonly && selection && (
        <AnnotationPopover
          selection={selection}
          onClose={() => setSelection(undefined)}
        />
      )}
      {/* Live mermaid diagram preview */}
      {state.lang === "mermaid" && <MermaidPreview />}
    </div>
  );
}
