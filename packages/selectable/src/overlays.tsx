import type { CSSProperties } from "react";
import { use } from "react";
import { useRender } from "@base-ui/react/use-render";
import { DragOverlay as Overlay } from "@dnd-kit/react";
import { createPortal } from "react-dom";

import { ContainerContext, useSelectableDrag, useSnapshot } from "./context";
import type { Zone } from "./geometry";
import type {
  SelectableDragOverlayProps,
  SelectableDropIndicatorProps,
  SelectableMarqueeProps,
} from "./types";

const fixed: CSSProperties = {
  position: "fixed",
  pointerEvents: "none",
  zIndex: 1000,
};
export function Marquee({
  ref,
  render,
  style,
  ...props
}: SelectableMarqueeProps) {
  const id = use(ContainerContext);
  const box = useSnapshot((s) => (s.container === id ? s.box : null));
  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    props: {
      "data-marquee": "",
      "aria-hidden": true,
      ...props,
      style: {
        ...style,
        ...fixed,
        left: box?.left,
        top: box?.top,
        width: box?.width,
        height: box?.height,
      },
    },
  });
  return box ? createPortal(element, document.body) : null;
}
export function DragOverlay({
  children,
  className,
}: SelectableDragOverlayProps) {
  const drag = useSelectableDrag();
  return (
    <Overlay className={className} dropAnimation={null}>
      {drag &&
        (children ?? (
          <div aria-hidden>
            {drag.sources.map((source) => (
              <div key={source.id}>{source.id}</div>
            ))}
          </div>
        ))}
    </Overlay>
  );
}
function Indicator({
  zone,
  hint,
  options,
}: {
  zone: Zone;
  hint: boolean;
  options: SelectableDropIndicatorProps;
}) {
  const { direction, rect: r } = zone;
  const { ref, render, style, ...props } = options;
  const vertical = direction === "left" || direction === "right";
  return useRender({
    defaultTagName: "div",
    render,
    ref: hint ? undefined : ref,
    props: {
      "aria-hidden": true,
      "data-drop-indicator": "",
      "data-direction": direction,
      "data-hint": hint ? "" : undefined,
      ...props,
      style: {
        ...style,
        ...fixed,
        left: direction === "right" ? r.right : r.left,
        top: direction === "below" ? r.bottom : r.top,
        width: vertical ? style?.width : r.width,
        height: vertical || direction === "onto" ? r.height : style?.height,
      },
    },
  });
}
export function DropIndicator(props: SelectableDropIndicatorProps) {
  const zones = useSnapshot((s) => s.zones);
  return zones.length
    ? createPortal(
        zones
          .map((zone, index) => (
            <Indicator
              key={zone.key + zone.direction}
              zone={zone}
              hint={index !== 0}
              options={props}
            />
          ))
          .reverse(),
        document.body,
      )
    : null;
}
