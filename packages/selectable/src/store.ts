import type { DragDropManager } from "@dnd-kit/react";

import {
  candidates,
  rectangle,
  resolveDropZone,
  resolveSelection,
  type Point,
  type Rect,
  type Zone,
} from "./geometry";
import { autoScroll, Measurements, scrollers, scrollOffset } from "./scroll";
import type {
  SelectableDrag,
  SelectableDrop,
  SelectableDropTargetProps,
  SelectableRootProps,
  SelectableSource,
  SelectionChangeDetails,
} from "./types";

interface ItemRecord {
  source: SelectableSource;
  element: HTMLElement;
  group: string;
  disabled: boolean;
}
interface TargetRecord {
  element: HTMLElement;
  target: SelectableSource;
  options: Pick<SelectableDropTargetProps, "directions" | "accept" | "onDrop">;
}
interface Snapshot {
  selectedIds: ReadonlySet<string>;
  previewIds: ReadonlySet<string>;
  box: Rect | null;
  container: string | null;
  drag: SelectableDrag | null;
  drop: SelectableDrop | null;
  zones: Zone[];
}
const empty = new Set<string>();
function inOrder(a: ItemRecord, b: ItemRecord) {
  return a.element.compareDocumentPosition(b.element) &
    Node.DOCUMENT_POSITION_FOLLOWING
    ? -1
    : 1;
}
function toggle(ids: Set<string>, id: string) {
  if (ids.has(id)) ids.delete(id);
  else ids.add(id);
}
export class Store {
  items = new Map<string, ItemRecord>();
  targets = new Map<string, TargetRecord>();
  measurements = new Measurements();
  listeners = new Set<() => void>();
  state: Snapshot;
  anchor?: string;
  manager?: DragDropManager;
  dragElements: HTMLElement[] = [];
  cleanup?: () => void;
  suppressClick = false;
  constructor(public props: SelectableRootProps) {
    this.state = {
      selectedIds: props.selection ?? props.defaultSelection ?? empty,
      previewIds: empty,
      box: null,
      container: null,
      drag: null,
      drop: null,
      zones: [],
    };
  }
  configure(props: SelectableRootProps) {
    this.props = props;
    if (props.selection && props.selection !== this.state.selectedIds)
      this.patch({ selectedIds: props.selection });
  }
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  patch(changes: Partial<Snapshot>) {
    this.state = { ...this.state, ...changes };
    this.listeners.forEach((fn) => fn());
  }
  ordered(container?: string) {
    return [...this.items.values()]
      .filter(
        (i) =>
          !i.disabled && (!container || i.source.containerId === container),
      )
      .sort(inOrder);
  }
  commit(ids: ReadonlySet<string>, reason: SelectionChangeDetails["reason"]) {
    if (this.props.selection === undefined) this.patch({ selectedIds: ids });
    this.props.onSelectionChange?.(ids, { reason });
  }
  click(id: string, shift: boolean, multi: boolean, container?: string) {
    if (shift && this.anchor) {
      const list = this.ordered(container).map((i) => i.source.id);
      const a = list.indexOf(this.anchor),
        b = list.indexOf(id);
      if (a >= 0 && b >= 0) {
        this.commit(
          new Set(list.slice(Math.min(a, b), Math.max(a, b) + 1)),
          "range",
        );
        return;
      }
    }
    this.anchor = id;
    if (!multi) {
      this.commit(new Set([id]), "click");
      return;
    }
    const next = new Set(this.state.selectedIds);
    toggle(next, id);
    this.commit(next, "toggle");
  }
  actions = {
    select: (id: string) => this.click(id, false, false),
    selectMany: (ids: readonly string[]) =>
      this.commit(new Set(ids), "programmatic"),
    selectRange: (id: string) =>
      this.click(
        id,
        true,
        false,
        this.ordered().find((i) => i.source.id === id)?.source.containerId,
      ),
    toggle: (id: string) => this.click(id, false, true),
    selectAll: (containerId: string) =>
      this.commit(
        new Set(this.ordered(containerId).map((i) => i.source.id)),
        "select-all",
      ),
    clear: () => {
      this.anchor = undefined;
      this.commit(new Set(), "clear");
    },
    cancel: () => {
      if (this.manager) this.manager.actions.stop({ canceled: true });
      else this.cleanup?.();
    },
  };
  marquee(el: HTMLElement, id: string, e: PointerEvent, contain: boolean) {
    if (this.cleanup || !e.isPrimary) return;
    const initial = this.state.selectedIds;
    const nodes = scrollers(el);
    const offset = scrollOffset(nodes);
    let p = { x: e.clientX, y: e.clientY },
      shift = e.shiftKey;
    const controller = new AbortController();
    const options = { signal: controller.signal, capture: true };
    let frame = 0,
      time = performance.now();
    this.measurements.reset();
    const update = () => {
      const now = scrollOffset(nodes);
      const box = rectangle(
        { x: e.clientX + offset.x - now.x, y: e.clientY + offset.y - now.y },
        p,
      );
      const items = this.ordered(id);
      const hits = resolveSelection(
        items.map((i) => ({
          id: i.source.id,
          group: i.group,
          rect: this.measurements.rect(i.element),
        })),
        box,
        contain,
      );
      if (initial.size) {
        const local = new Set(items.map((i) => i.source.id));
        for (const key of initial) {
          if (!local.has(key)) hits.add(key);
          else if (shift) toggle(hits, key);
        }
      }
      this.patch({ box, previewIds: hits });
    };
    const refresh = () => {
      this.measurements.reset();
      if (this.state.box) update();
    };
    this.measurements.start(refresh);
    const tick = (now: number) => {
      if (
        this.state.box &&
        autoScroll(
          nodes,
          p,
          Math.min(2, (now - time) * 0.06),
          e.pointerType === "touch",
        )
      )
        refresh();
      time = now;
      frame = requestAnimationFrame(tick);
    };
    const cancel = () => {
      controller.abort();
      this.measurements.stop();
      cancelAnimationFrame(frame);
      if (el.hasPointerCapture(e.pointerId))
        el.releasePointerCapture(e.pointerId);
      this.cleanup = undefined;
      this.patch({ box: null, container: null, previewIds: empty });
    };
    this.cleanup = cancel;
    this.patch({ container: id });
    el.setPointerCapture(e.pointerId);
    window.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerId !== e.pointerId) return;
        p = { x: event.clientX, y: event.clientY };
        shift = event.shiftKey;
        update();
      },
      options,
    );
    window.addEventListener(
      "pointerup",
      (event) => {
        if (event.pointerId !== e.pointerId) return;
        p = { x: event.clientX, y: event.clientY };
        this.measurements.reset();
        if (this.state.box || p.x !== e.clientX || p.y !== e.clientY) update();
        const { box, previewIds } = this.state;
        cancel();
        if (box) this.commit(previewIds, "marquee");
        else if (!shift) this.actions.clear();
      },
      options,
    );
    el.addEventListener("lostpointercapture", cancel, options);
    window.addEventListener("pointercancel", cancel, options);
    window.addEventListener("blur", cancel, options);
    window.addEventListener("scroll", refresh, options);
    window.addEventListener("resize", refresh, options);
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") cancel();
      else if (event.key === "Shift" && this.state.box) {
        shift = event.shiftKey;
        update();
      }
    };
    window.addEventListener("keydown", key, options);
    window.addEventListener("keyup", key, options);
    frame = requestAnimationFrame(tick);
  }
  start(key: string, manager: DragDropManager) {
    const item = this.items.get(key);
    if (!item || this.cleanup) {
      manager.actions.stop({ canceled: true });
      return;
    }
    const active = item.source;
    const selected = this.state.selectedIds.has(active.id)
      ? this.state.selectedIds
      : new Set([active.id]);
    if (selected !== this.state.selectedIds) this.commit(selected, "drag");
    const seen = new Set<string>();
    const items = this.ordered().filter(
      (i) =>
        selected.has(i.source.id) && (i.source.id !== active.id || i === item),
    );
    const elements = new Set(items.map((i) => i.element));
    const roots = items.filter((i) => {
      if (seen.has(i.source.id)) return false;
      for (
        let parent = i.element.parentElement;
        parent;
        parent = parent.parentElement
      )
        if (elements.has(parent)) return false;
      seen.add(i.source.id);
      return true;
    });
    this.dragElements = roots.map((i) => i.element);
    const event = manager.dragOperation.activatorEvent;
    const touch =
      event instanceof PointerEvent && event.pointerType === "touch";
    const drag: SelectableDrag = {
      active,
      sources: roots.map((i) => i.source),
      operation: event && "altKey" in event && event.altKey ? "copy" : "move",
    };
    this.manager = manager;
    this.suppressClick = true;
    this.patch({ drag });
    this.props.onDragStart?.(drag);
    const controller = new AbortController();
    const options = { signal: controller.signal, capture: true };
    const refresh = () => {
      this.measurements.reset();
      this.resolve(manager.dragOperation.position.current);
    };
    this.measurements.start(refresh);
    const keyChange = (event: KeyboardEvent) => {
      const current = this.state.drag;
      if (!current) return;
      const operation = event.altKey ? "copy" : "move";
      if (operation !== current.operation) {
        this.patch({ drag: { ...current, operation } });
        refresh();
      }
    };
    window.addEventListener("keydown", keyChange, options);
    window.addEventListener("keyup", keyChange, options);
    window.addEventListener("scroll", refresh, options);
    window.addEventListener("resize", refresh, options);
    window.addEventListener("blur", this.actions.cancel, options);
    let time = performance.now(),
      frame = 0;
    const tick = (now: number) => {
      const point = manager.dragOperation.position.current;
      const nodes = scrollers(document.elementFromPoint(point.x, point.y));
      if (autoScroll(nodes, point, Math.min(2, (now - time) * 0.06), touch))
        refresh();
      time = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    this.cleanup = () => {
      this.measurements.stop();
      controller.abort();
      cancelAnimationFrame(frame);
      this.cleanup = undefined;
    };
  }
  zonesFor(key: string, p: Point) {
    const info = this.targets.get(key),
      drag = this.state.drag;
    if (!info || !drag || !info.element.isConnected) return [];
    const { element, target, options } = info;
    if (
      this.dragElements.some((el) => el.contains(element)) ||
      drag.sources.some((s) => s.id === target.id)
    )
      return [];
    for (const node of this.measurements.clips(element)) {
      const clip = this.measurements.rect(node);
      if (
        p.x < clip.left ||
        p.x > clip.right ||
        p.y < clip.top ||
        p.y > clip.bottom
      )
        return [];
    }
    const container = element.closest("[data-selectable-container]");
    let depth = 0;
    for (
      let n = container;
      n;
      n = n.parentElement?.closest("[data-selectable-container]") ?? null
    )
      depth++;
    const directions = options.accept
      ? options.directions.filter(
          (direction) =>
            options.accept?.({ ...drag, target, direction }) ?? true,
        )
      : options.directions;
    const rect = this.measurements.rect(element);
    if (!rect.height || !rect.width) return [];
    return candidates(
      key,
      rect,
      p,
      directions,
      depth,
      element.hasAttribute("data-last-item"),
    );
  }
  resolve(p: Point, all?: Zone[], sync = true) {
    if (!this.state.drag) return;
    const zones = resolveDropZone(
      all
        ? all.filter((z) => this.targets.has(z.key))
        : [...this.targets.keys()].flatMap((key) => this.zonesFor(key, p)),
      p.x,
    );
    const first = zones[0];
    const hint = (z: Zone) => ({
      direction: z.direction,
      target: this.targets.get(z.key)!.target,
    });
    const previous = this.state.zones;
    if (
      previous.length !== zones.length ||
      zones.some((z, i) => {
        const old = previous[i];
        return (
          old?.key !== z.key ||
          old.direction !== z.direction ||
          old.rect.left !== z.rect.left ||
          old.rect.top !== z.rect.top ||
          old.rect.width !== z.rect.width ||
          old.rect.height !== z.rect.height
        );
      })
    )
      this.patch({
        zones,
        drop: first
          ? { ...hint(first), hints: zones.slice(1).map(hint) }
          : null,
      });
    const manager = this.manager;
    if (sync && manager && manager.dragOperation.target?.id !== first?.key)
      void manager.actions.setDropTarget(first?.key ?? null);
  }
  end(canceled: boolean, p: Point) {
    const { drag } = this.state;
    if (!drag) return;
    this.cleanup?.();
    this.manager = undefined;
    if (this.dragElements.some((el) => !el.isConnected)) canceled = true;
    if (!canceled) this.resolve(p, undefined, false);
    this.measurements.stop();
    const zone = this.state.zones[0];
    const info = zone && this.targets.get(zone.key);
    const drop =
      !canceled && info
        ? { ...drag, target: info.target, direction: zone.direction }
        : null;
    this.dragElements = [];
    this.patch({ drag: null, drop: null, zones: [] });
    setTimeout(() => {
      this.suppressClick = false;
    }, 0);
    if (canceled) this.props.onDragCancel?.(drag);
    else {
      if (drop) (info?.options.onDrop ?? this.props.onDrop)?.(drop);
      this.props.onDragEnd?.({ ...drag, drop });
    }
  }
}
