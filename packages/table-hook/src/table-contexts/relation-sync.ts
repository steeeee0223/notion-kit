import { v4 } from "uuid";

import type { ColumnDefs, Row } from "@/lib/types";
import { readReferences } from "@/plugins/references";
import type { RelationConfig } from "@/plugins/relation";

export function getReciprocalRelations(
  properties: readonly ColumnDefs[number][],
  databaseId: string,
) {
  return properties.flatMap(({ type, isDeleted, config, id }) => {
    if (type !== "relation" || isDeleted) return [];
    const relation = config as RelationConfig | undefined;
    return relation?.databaseId === databaseId && relation.reciprocalPropertyId
      ? [{ propertyId: id, reciprocalId: relation.reciprocalPropertyId }]
      : [];
  });
}

function changedLinks(previous: unknown, next: unknown) {
  if (previous === next) return [];
  const before = new Set(readReferences(previous).map(({ id }) => id));
  const after = new Set(readReferences(next).map(({ id }) => id));
  return [...new Set([...before, ...after])]
    .filter((id) => before.has(id) !== after.has(id))
    .map((id) => ({ id, linked: after.has(id) }));
}

function updateLink<T extends Row>(
  row: T,
  propertyId: string,
  sourceRowId: string,
  linked: boolean,
): T {
  const cell = row.properties[propertyId];
  const references = readReferences(cell?.value);
  if (references.some(({ id }) => id === sourceRowId) === linked) return row;
  return {
    ...row,
    properties: {
      ...row.properties,
      [propertyId]: {
        id: cell?.id ?? v4(),
        value: linked
          ? [...references, { id: sourceRowId, name: "" }]
          : references.filter(({ id }) => id !== sourceRowId),
      },
    },
  };
}

export function syncRelationRows<T extends Row>(
  previous: readonly Row[],
  next: readonly Row[],
  target: T[],
  relations: ReturnType<typeof getReciprocalRelations>,
): T[] {
  if (previous === next || relations.length === 0) return target;
  const before = new Map(previous.map((row) => [row.id, row]));
  const after = new Map(next.map((row) => [row.id, row]));
  const targets = new Map(target.map((row) => [row.id, row]));
  const edited = new Map<string, T>();

  const applyLink = (
    rowId: string,
    propertyId: string,
    sourceId: string,
    linked: boolean,
  ) => {
    const row = edited.get(rowId) ?? targets.get(rowId);
    if (!row) return;
    const updated = updateLink(row, propertyId, sourceId, linked);
    if (updated !== row) edited.set(rowId, updated);
  };

  for (const sourceId of new Set([...before.keys(), ...after.keys()])) {
    const oldRow = before.get(sourceId);
    const newRow = after.get(sourceId);
    if (oldRow === newRow) continue;
    for (const { propertyId, reciprocalId } of relations) {
      const links = changedLinks(
        oldRow?.properties[propertyId]?.value,
        newRow?.properties[propertyId]?.value,
      );
      for (const { id, linked } of links)
        applyLink(id, reciprocalId, sourceId, linked);
    }
  }
  return edited.size ? target.map((row) => edited.get(row.id) ?? row) : target;
}
