import { cn } from "@notion-kit/cn";
import {
  Selectable as Primitive,
  type SelectableDragAreaProps,
  type SelectableDragHandleProps,
  type SelectableDragOverlayProps,
  type SelectableDropIndicatorProps,
  type SelectableItemProps,
  type SelectableMarqueeProps,
  type SelectableScrollAreaProps,
} from "@notion-kit/selectable";

export * from "@notion-kit/selectable";

function Item({ className, ...props }: SelectableItemProps) {
  return (
    <Primitive.Item
      className={cn(
        "data-dragging:opacity-40 data-selected:bg-bluBacAccPri/30 data-selecting:bg-bluBacAccPri/15",
        className,
      )}
      {...props}
    />
  );
}
function Marquee({ className, ...props }: SelectableMarqueeProps) {
  return (
    <Primitive.Marquee
      className={cn(
        "rounded-sm border border-bluBorAccPri bg-bluBacAccPri/10",
        className,
      )}
      {...props}
    />
  );
}
function DragArea({ className, ...props }: SelectableDragAreaProps) {
  return (
    <Primitive.DragArea
      className={cn("cursor-grab active:cursor-grabbing", className)}
      {...props}
    />
  );
}
function DragHandle({ className, ...props }: SelectableDragHandleProps) {
  return (
    <Primitive.DragHandle
      className={cn("cursor-grab touch-none active:cursor-grabbing", className)}
      {...props}
    />
  );
}
function DragOverlay({ className, ...props }: SelectableDragOverlayProps) {
  return (
    <Primitive.DragOverlay
      className={cn(
        "pointer-events-none min-h-fit max-w-[85vw] min-w-fit rounded-lg border bg-popBac p-1 shadow-lg",
        className,
      )}
      {...props}
    />
  );
}
function DropIndicator({ className, ...props }: SelectableDropIndicatorProps) {
  return (
    <Primitive.DropIndicator
      className={cn(
        "size-0.5 bg-bluBorAccPri data-hint:opacity-40 data-[direction=onto]:border-2 data-[direction=onto]:border-bluBorAccPri data-[direction=onto]:bg-bluBacAccPri/15",
        className,
      )}
      {...props}
    />
  );
}
function ScrollArea({ axis, className, ...props }: SelectableScrollAreaProps) {
  return (
    <Primitive.ScrollArea
      axis={axis}
      className={cn(
        axis === "horizontal"
          ? "overflow-x-auto"
          : axis === "vertical"
            ? "overflow-y-auto"
            : "overflow-auto",
        className,
      )}
      {...props}
    />
  );
}
export const Selectable = {
  ...Primitive,
  Item,
  Marquee,
  DragHandle,
  DragArea,
  DragOverlay,
  DropIndicator,
  ScrollArea,
};
