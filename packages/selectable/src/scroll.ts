import { scrollStep, type Point } from "./geometry";

export function scrollers(el: Element | null) {
  const result: HTMLElement[] = [];
  for (let node = el; node; node = node.parentElement) {
    if (!(node instanceof HTMLElement)) continue;
    if (node.hasAttribute("data-selectable-scroll")) {
      result.push(node);
      continue;
    }
    const style = getComputedStyle(node);
    if (/(auto|scroll)/.test(style.overflowX + style.overflowY))
      result.push(node);
  }
  const root = document.scrollingElement;
  if (root instanceof HTMLElement && !result.includes(root)) result.push(root);
  return result;
}
function bounds(node: HTMLElement) {
  return node === document.scrollingElement
    ? new DOMRect(0, 0, window.innerWidth, window.innerHeight)
    : node.getBoundingClientRect();
}
export function scrollOffset(nodes: HTMLElement[]) {
  return nodes.reduce(
    (sum, n) => ({ x: sum.x + n.scrollLeft, y: sum.y + n.scrollTop }),
    { x: 0, y: 0 },
  );
}
export function autoScroll(
  nodes: HTMLElement[],
  point: Point,
  scale: number,
  touch: boolean,
) {
  let moved = false;
  for (const horizontal of [false, true]) {
    for (const node of nodes) {
      const axis = node.dataset.selectableScroll;
      if (axis === (horizontal ? "vertical" : "horizontal")) continue;
      const prop = horizontal ? "scrollLeft" : "scrollTop";
      const before = node[prop];
      const size = horizontal ? node.clientWidth : node.clientHeight;
      if ((horizontal ? node.scrollWidth : node.scrollHeight) <= size) continue;
      const r = bounds(node);
      const a = horizontal ? point.x - r.left : point.y - r.top;
      const b = horizontal ? r.right - point.x : r.bottom - point.y;
      const delta =
        scrollStep(b, size, horizontal, touch) -
        scrollStep(a, size, horizontal, touch);
      if (!delta) continue;
      node[prop] += Math.sign(delta) * Math.max(1, Math.abs(delta) * scale);
      if (node[prop] !== before) {
        moved = true;
        break;
      }
    }
  }
  return moved;
}

export class Measurements {
  private rects = new WeakMap<HTMLElement, DOMRect>();
  private ancestors = new WeakMap<HTMLElement, HTMLElement[]>();
  private observer?: ResizeObserver;

  start(refresh: () => void) {
    if (typeof ResizeObserver !== "undefined")
      this.observer = new ResizeObserver(refresh);
  }
  reset() {
    this.rects = new WeakMap();
    this.ancestors = new WeakMap();
  }
  stop() {
    this.observer?.disconnect();
    this.observer = undefined;
    this.reset();
  }
  rect(node: HTMLElement) {
    let rect = this.rects.get(node);
    if (!rect) {
      rect = bounds(node);
      this.observer?.observe(node);
      this.rects.set(node, rect);
    }
    return rect;
  }
  clips(element: HTMLElement) {
    let nodes = this.ancestors.get(element);
    if (!nodes) {
      nodes = scrollers(element.parentElement);
      this.ancestors.set(element, nodes);
    }
    return nodes;
  }
}
