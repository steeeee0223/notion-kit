import type { ReactNode } from "react";
import type { useRender } from "@base-ui/react/use-render";

export type DropDirection = "above" | "below" | "left" | "right" | "onto";
export interface SelectableSource {
  id: string;
  containerId: string;
  data: unknown;
}
export type SelectableTarget = SelectableSource;
export interface SelectableDrag {
  active: SelectableSource;
  sources: readonly SelectableSource[];
  operation: "move" | "copy";
}
export interface SelectableDropEvent extends SelectableDrag {
  target: SelectableTarget;
  direction: DropDirection;
}
export type DropContext = SelectableDropEvent;
export type DragStartEvent = SelectableDrag;
export type DragCancelEvent = SelectableDrag;
export interface DragEndEvent extends SelectableDrag {
  drop: SelectableDropEvent | null;
}
export interface SelectionChangeDetails {
  reason:
    | "click"
    | "toggle"
    | "range"
    | "marquee"
    | "drag"
    | "clear"
    | "select-all"
    | "programmatic";
}
export interface SelectableRootProps {
  children: ReactNode;
  selection?: ReadonlySet<string>;
  defaultSelection?: ReadonlySet<string>;
  onSelectionChange?: (
    selection: ReadonlySet<string>,
    details: SelectionChangeDetails,
  ) => void;
  onDragStart?: (event: DragStartEvent) => void;
  onDragEnd?: (event: DragEndEvent) => void;
  onDragCancel?: (event: DragCancelEvent) => void;
  onDrop?: (event: SelectableDropEvent) => void;
}
type Div = useRender.ComponentProps<"div">;
export interface SelectableContainerProps extends Div {
  id: string;
  mode?: "intersect" | "contain";
}
export interface SelectableItemProps extends Div {
  id: string;
  data?: unknown;
  disabled?: boolean;
}
export interface SelectableDropTargetProps extends Omit<Div, "onDrop"> {
  data?: unknown;
  directions: readonly DropDirection[];
  accept?: (context: DropContext) => boolean;
  onDrop?: (event: SelectableDropEvent) => void;
}
export type SelectableDragAreaProps = Div;
export type SelectableDragHandleProps = useRender.ComponentProps<"button">;
export type SelectableIgnoreProps = Div;
export interface SelectableGroupProps {
  children: ReactNode;
}
export interface SelectableScrollAreaProps extends Div {
  axis?: "vertical" | "horizontal" | "both";
}
export type SelectableMarqueeProps = Div;
export type SelectableDropIndicatorProps = Div;
export interface SelectableDragOverlayProps {
  children?: ReactNode;
  className?: string;
}
export interface DropHint {
  target: SelectableTarget;
  direction: DropDirection;
}
export interface SelectableDrop extends DropHint {
  hints: readonly DropHint[];
}
