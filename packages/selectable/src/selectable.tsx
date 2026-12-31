import { use, useCallback, useId, useLayoutEffect, useState } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { CollisionType, type CollisionDetector } from "@dnd-kit/abstract";
import {
  AutoScroller,
  defaultPreset,
  PointerActivationConstraints,
} from "@dnd-kit/dom";
import {
  DragDropProvider,
  PointerSensor,
  useDraggable,
  useDroppable,
} from "@dnd-kit/react";

import {
  ContainerContext,
  Context,
  GroupContext,
  ItemContext,
  useItem,
  useItemState,
  useSnapshot,
  useStore,
} from "./context";
import type { Zone } from "./geometry";
import { Store } from "./store";
import type {
  SelectableContainerProps,
  SelectableDragAreaProps,
  SelectableDragHandleProps,
  SelectableDropTargetProps,
  SelectableGroupProps,
  SelectableIgnoreProps,
  SelectableItemProps,
  SelectableRootProps,
  SelectableScrollAreaProps,
} from "./types";

const interactive =
  'button,input,textarea,select,a[href],[contenteditable]:not([contenteditable="false"]),[role="button"],[data-selectable-ignore]';
const plugins = defaultPreset.plugins.filter(
  (plugin) => plugin !== AutoScroller,
);
const sensors = [
  PointerSensor.configure({
    activationConstraints(event) {
      return event.pointerType === "touch"
        ? [new PointerActivationConstraints.Delay({ value: 500, tolerance: 5 })]
        : [new PointerActivationConstraints.Distance({ value: 6 })];
    },
    preventActivation(event, source) {
      const el = event.target;
      if (!(el instanceof Element) || el.closest("[data-selectable-ignore]"))
        return true;
      if (
        el.closest("[data-selectable-item]") !==
        source.element?.closest("[data-selectable-item]")
      )
        return true;
      const control = el.closest(interactive);
      return (
        !!control &&
        control !== source.element &&
        source.element.contains(control)
      );
    },
  }),
  ...defaultPreset.sensors.filter((sensor) => sensor !== PointerSensor),
];
export function Root(props: SelectableRootProps) {
  const [store] = useState(() => new Store(props));
  useLayoutEffect(() => {
    store.configure(props);
  });
  useLayoutEffect(() => () => store.cleanup?.(), [store]);
  return (
    <Context value={store}>
      <DragDropProvider
        plugins={plugins}
        sensors={sensors}
        onDragStart={({ operation }, manager) =>
          store.start(String(operation.source?.data.itemKey), manager)
        }
        onCollision={(event, manager) => {
          event.preventDefault();
          const zones = event.collisions.flatMap(
            (c) => (c.data?.zones as Zone[] | undefined) ?? [],
          );
          store.resolve(manager.dragOperation.position.current, zones);
        }}
        onDragEnd={({ operation, canceled, nativeEvent }) => {
          const point =
            nativeEvent instanceof MouseEvent
              ? { x: nativeEvent.clientX, y: nativeEvent.clientY }
              : operation.position.current;
          store.end(canceled, point);
        }}
      >
        {props.children}
      </DragDropProvider>
    </Context>
  );
}
export function Container({
  id,
  mode,
  render,
  ref,
  ...props
}: SelectableContainerProps) {
  const store = useStore();
  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        ...{ "data-selectable-container": id },
        onPointerDown(e) {
          if (
            e.defaultPrevented ||
            e.button !== 0 ||
            !(e.target instanceof Element) ||
            e.target.closest("[data-selectable-container]") !== e.currentTarget
          )
            return;
          const ignore = e.target.closest(
            interactive + ",[data-selectable-item]",
          );
          if (ignore && e.currentTarget.contains(ignore)) return;
          const node = e.currentTarget,
            r = node.getBoundingClientRect();
          if (
            e.clientX >= r.left + node.clientLeft + node.clientWidth ||
            e.clientY >= r.top + node.clientTop + node.clientHeight
          )
            return;
          e.preventDefault();
          store.marquee(node, id, e.nativeEvent, mode === "contain");
        },
        onKeyDown(e) {
          if (
            e.defaultPrevented ||
            !(e.target instanceof Element) ||
            e.target.closest(interactive)
          )
            return;
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "a") {
            e.preventDefault();
            store.actions.selectAll(id);
          }
        },
      },
      props,
    ),
  });
  return (
    <ContainerContext value={id}>
      <ItemContext value={null}>
        <GroupContext value={null}>{element}</GroupContext>
      </ItemContext>
    </ContainerContext>
  );
}
export function Group({ children }: SelectableGroupProps) {
  return <GroupContext value={useId()}>{children}</GroupContext>;
}
export function Item({
  id,
  data,
  disabled = false,
  render,
  ref,
  ...props
}: SelectableItemProps) {
  const key = useId();
  const store = useStore();
  const containerId = use(ContainerContext);
  const group = use(GroupContext) ?? containerId;
  const state = useItemState(id);
  function select(e: React.MouseEvent | React.KeyboardEvent) {
    store.click(
      id,
      e.shiftKey,
      e.metaKey || e.ctrlKey,
      containerId ?? undefined,
    );
  }
  const register = useCallback(
    (element: HTMLDivElement | null) => {
      store.measurements.reset();
      if (element && containerId && group)
        store.items.set(key, {
          element,
          source: { id, containerId, data },
          disabled,
          group,
        });
      else store.items.delete(key);
    },
    [store, key, id, data, disabled, containerId, group],
  );
  const element = useRender({
    defaultTagName: "div",
    render,
    ref: [ref ?? null, register],
    state: { ...state, disabled },
    props: mergeProps<"div">(
      {
        ...{ "data-selectable-item": id },
        tabIndex: disabled ? -1 : 0,
        onClick(e) {
          if (
            disabled ||
            e.defaultPrevented ||
            store.suppressClick ||
            !(e.target instanceof Element) ||
            e.target.closest("[data-selectable-item]") !== e.currentTarget
          )
            return;
          const control = e.target.closest(interactive);
          if (control && control !== e.currentTarget) return;
          select(e);
        },
        onKeyDown(e) {
          if (
            disabled ||
            e.defaultPrevented ||
            e.target !== e.currentTarget ||
            e.key !== "Enter" ||
            e.currentTarget.hasAttribute("data-drag-area")
          )
            return;
          e.preventDefault();
          select(e);
        },
      },
      props,
    ),
  });
  if (!containerId) throw Error("Selectable.Item requires a Container");
  return (
    <ItemContext value={{ key, id, disabled, data }}>
      <GroupContext value={key}>{element}</GroupContext>
    </ItemContext>
  );
}
export function DragArea({ render, ref, ...props }: SelectableDragAreaProps) {
  const item = useItem();
  const drag = useDraggable({
    id: useId(),
    data: { itemKey: item.key },
    disabled: item.disabled,
  });
  return useRender({
    defaultTagName: "div",
    render,
    ref: [ref ?? null, drag.ref],
    props: { "data-drag-area": "", tabIndex: item.disabled ? -1 : 0, ...props },
  });
}
export function DragHandle({
  render,
  ref,
  ...props
}: SelectableDragHandleProps) {
  const item = useItem();
  const drag = useDraggable({
    id: useId(),
    data: { itemKey: item.key },
    disabled: item.disabled || props.disabled,
  });
  return useRender({
    defaultTagName: "button",
    render,
    ref: [ref ?? null, drag.ref],
    props: {
      "data-drag-handle": "",
      type: "button",
      ...props,
      disabled: item.disabled || props.disabled,
    },
  });
}
export function DropTarget({
  id,
  data,
  accept,
  onDrop,
  directions,
  render,
  ref,
  ...props
}: SelectableDropTargetProps) {
  const item = use(ItemContext);
  const containerId = use(ContainerContext);
  const targetId = id ?? item?.id;
  const store = useStore();
  const key = useId();
  const detector = useCallback<CollisionDetector>(
    ({ droppable, dragOperation }) => {
      const zones = store.zonesFor(key, dragOperation.position.current);
      return zones.length
        ? {
            id: droppable.id,
            value: 1,
            priority: 0,
            type: CollisionType.PointerIntersection,
            data: { zones },
          }
        : null;
    },
    [key, store],
  );
  const { ref: dropRef } = useDroppable({
    id: key,
    collisionDetector: detector,
  });
  const register = useCallback(
    (element: HTMLDivElement | null) => {
      store.measurements.reset();
      if (element && targetId && containerId && !item?.disabled)
        store.targets.set(key, {
          element,
          target: { id: targetId, containerId, data: data ?? item?.data },
          options: { directions, accept, onDrop },
        });
      else store.targets.delete(key);
    },
    [key, targetId, containerId, data, item, directions, accept, onDrop, store],
  );
  const direction = useSnapshot((s) =>
    s.zones[0]?.key === key ? s.zones[0].direction : undefined,
  );
  const element = useRender({
    defaultTagName: "div",
    render,
    ref: [ref ?? null, dropRef, register],
    state: { dropActive: !!direction, dropDirection: direction },
    props: { "data-drop-target": targetId, ...props },
  });
  if (!targetId || !containerId)
    throw Error("DropTarget requires a Container and an id or Item");
  return element;
}
export function Ignore({ ref, render, ...props }: SelectableIgnoreProps) {
  return useRender({
    defaultTagName: "div",
    ref,
    render,
    props: { "data-selectable-ignore": "", ...props },
  });
}
export function ScrollArea({
  ref,
  render,
  axis = "both",
  ...props
}: SelectableScrollAreaProps) {
  return useRender({
    defaultTagName: "div",
    ref,
    render,
    props: { "data-selectable-scroll": axis, ...props },
  });
}
