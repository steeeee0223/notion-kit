import type { DropDirection } from "./types";

export interface Point {
  x: number;
  y: number;
}
export type Rect = Pick<
  DOMRect,
  "left" | "top" | "right" | "bottom" | "height" | "width"
>;
export function rectangle(a: Point, b: Point): Rect {
  return {
    left: Math.min(a.x, b.x),
    top: Math.min(a.y, b.y),
    right: Math.max(a.x, b.x),
    bottom: Math.max(a.y, b.y),
    width: Math.abs(a.x - b.x),
    height: Math.abs(a.y - b.y),
  };
}
function intersects(a: Rect, b: Rect, contain = false) {
  return contain
    ? a.left <= b.left &&
        a.right >= b.right &&
        a.top <= b.top &&
        a.bottom >= b.bottom
    : a.left <= b.right &&
        a.right >= b.left &&
        a.top <= b.bottom &&
        a.bottom >= b.top;
}
export function resolveSelection(
  items: readonly { id: string; group: string; rect: Rect }[],
  box: Rect,
  contain = false,
) {
  const groups = new Map<string, string[]>();
  for (const { id, group, rect } of items) {
    if (!intersects(box, rect, contain)) continue;
    const list = groups.get(group) ?? [];
    list.push(id);
    groups.set(group, list);
  }
  const hits = Array.from(groups.values());
  return new Set(hits.find((group) => group.length > 1) ?? hits.at(-1));
}
export interface Zone {
  key: string;
  direction: DropDirection;
  rect: Rect;
  priority: number;
  distance: number;
}
export function candidates(
  key: string,
  r: Rect,
  { x, y }: Point,
  directions: readonly DropDirection[],
  priority: number,
  last = false,
) {
  const maxInset = r.height > 50 ? 25 : 125;
  const withinHeight = y >= r.top && y <= r.bottom;
  const out: Zone[] = [];
  for (const direction of directions) {
    const add = (distance: number) =>
      out.push({ key, rect: r, direction, priority, distance });
    if (direction === "above" || direction === "below") {
      if (x < r.left - 30 || x > r.right) continue;
      const above = direction === "above";
      const inset = above ? y - r.top : r.bottom - y;
      if (inset <= maxInset && (inset >= -125 || (!above && last)))
        add(Math.abs(inset));
      continue;
    }
    if (!withinHeight) continue;
    if (direction === "onto") {
      if (x >= r.left && x <= r.right) add(0);
      continue;
    }
    const distance = Math.abs(x - r[direction]);
    if (distance <= 200) add(distance);
  }
  return out;
}
function lineY(zone: Zone) {
  return zone.direction === "above" ? zone.rect.top : zone.rect.bottom;
}
function lineX(zone: Zone) {
  return zone.direction === "left" ? zone.rect.left : zone.rect.right;
}
export function resolveDropZone(all: Zone[], x: number) {
  const priority = all.reduce((max, z) => Math.max(max, z.priority), -Infinity);
  const zones = all.filter((z) => z.priority === priority);
  const rows = zones
    .filter((z) => z.direction === "above" || z.direction === "below")
    .sort((a, b) => a.distance - b.distance);
  const nearest = rows[0];
  const onto = zones.reduce<Zone | undefined>((best, zone) => {
    if (zone.direction !== "onto") return best;
    return !best || zone.rect.height < best.rect.height ? zone : best;
  }, undefined);
  if (onto && (!nearest || nearest.distance >= 7)) {
    const side = zones.find(
      (z) =>
        z.key === onto.key &&
        (z.direction === "left" || z.direction === "right") &&
        z.distance <= Math.min(16, z.rect.width / 4),
    );
    return [side ?? onto];
  }
  const sides = zones
    .filter((z) => z.direction === "left" || z.direction === "right")
    .sort((a, b) => a.distance - b.distance || a.rect.height - b.rect.height);
  const first = sides[0];
  if (first) {
    const edge = sides
      .filter((z) => Math.abs(lineX(z) - lineX(first)) < 20)
      .sort((a, b) => lineX(a) - lineX(b))[0];
    if (
      edge &&
      !rows.some(
        (z) => lineY(z) >= edge.rect.top && lineY(z) <= edge.rect.bottom,
      )
    )
      return [edge];
  }
  if (!nearest) return [];
  const lines = rows.filter((z) => Math.abs(lineY(z) - lineY(nearest)) <= 2);
  if (lines.length === 1) return lines;
  return lines
    .filter((z) => z.rect.left <= x && x <= z.rect.right)
    .sort((a, b) => b.rect.left - a.rect.left);
}
export function scrollStep(
  distance: number,
  size: number,
  horizontal = false,
  touch = false,
) {
  const threshold = Math.max(
    20,
    size * (touch ? 0.2 : horizontal ? 0.08 : 0.1),
  );
  return distance >= threshold
    ? 0
    : (size / 600) * (1 + 29 * Math.min(1, (1 - distance / threshold) ** 2));
}
