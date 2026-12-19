"use client";

import React, { useEffect, useId, useRef } from "react";

import { cn } from "@notion-kit/cn";
import { useInputField, useRect } from "@notion-kit/hooks";
import {
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@notion-kit/ui/primitives";

import { editorInputClassName, textEditorPopover } from "./editor-styles";
import { useCellEditorSelection } from "./use-cell-editor-selection";

interface TextInputPopoverProps extends TextInputPopoverContentProps {
  renderTrigger: ({ width }: { width: number }) => React.ReactElement;
}

export function TextInputPopover({
  renderTrigger,
  onUpdate,
  ...props
}: TextInputPopoverProps) {
  const { ref, rect } = useRect<HTMLButtonElement>();
  const [open, setOpen, onOpenChangeComplete] = useCellEditorSelection();
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      onOpenChangeComplete={onOpenChangeComplete}
    >
      <PopoverTrigger
        ref={ref}
        nativeButton={false}
        render={renderTrigger({ width: rect.width })}
      />
      <PopoverContent
        side="bottom"
        sideOffset={-rect.height}
        align="start"
        className={textEditorPopover.className}
      >
        <TextInputPopoverContent
          {...props}
          onCancel={() => setOpen(false)}
          onUpdate={(v) => {
            onUpdate(v);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

export interface TextInputPopoverContentProps {
  className?: string;
  value: string;
  onUpdate: (value: string) => void;
  onCancel?: () => void;
  commitOnUnchanged?: boolean;
}

export function TextInputPopoverContent({
  className,
  value,
  onUpdate,
  onCancel,
  commitOnUnchanged,
}: TextInputPopoverContentProps) {
  const id = useId();
  const currentValue = useRef(value);
  const { props, reset } = useInputField({
    id,
    initialValue: value,
    onUpdate,
  });

  useEffect(() => {
    currentValue.current = value;
  }, [value]);

  return (
    <Input
      spellCheck
      variant="flat"
      className={cn(editorInputClassName, className)}
      {...props}
      onChange={(event) => {
        currentValue.current = event.target.value;
        props.onChange?.(event);
      }}
      onBlur={(event) => {
        if (commitOnUnchanged) {
          onUpdate(currentValue.current);
          return;
        }
        props.onBlur?.(event);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          reset();
          onCancel?.();
          return;
        }
        if (commitOnUnchanged && event.key === "Enter") {
          event.stopPropagation();
          onUpdate(currentValue.current);
          return;
        }
        props.onKeyDown?.(event);
      }}
    />
  );
}
