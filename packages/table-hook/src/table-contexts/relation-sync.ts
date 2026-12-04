import { v4 } from "uuid";

import type { ColumnInfo, Row } from "@/lib/types";
import { readReferences } from "@/plugins/references";
import type { RelationConfig } from "@/plugins/relation";

/** Links of one row's relation that changed, to mirror on its reciprocal property */
export interface RelationChange {
  sourcePropertyId: string;
  targetPropertyId: string;
  sourceRowId: string;
  previousRowIds: readonly string[];
  nextRowIds: readonly string[];
}

/**
 * @summary Link changes of two-way relations within this table between two snapshots of its rows
 * @param databaseId The ID of this table, which two-way relations target
 */
export function getRelationChanges(
  previous: readonly Row[],
  next: readonly Row[],
  columns: Record<string, ColumnInfo>,
  databaseId: string,
): RelationChange[] {
  const relations = Object.values(columns).filter((property) => {
    if (property.type !== "relation" || property.isDeleted) return false;
    const config = property.config as RelationConfig;
    return (
      Boolean(config.reciprocalPropertyId) && config.databaseId === databaseId
    );
  });
  if (!relations.length) return [];
  const before = new Map(previous.map((row) => [row.id, row]));
  const after = new Map(next.map((row) => [row.id, row]));
  const changes: RelationChange[] = [];
  for (const sourceRowId of new Set([...before.keys(), ...after.keys()])) {
    const oldRow = before.get(sourceRowId);
    const newRow = after.get(sourceRowId);
    if (oldRow === newRow) continue;
    for (const property of relations) {
      const config = property.config as RelationConfig;
      const oldValue: unknown = oldRow?.properties[property.id]?.value;
      const newValue: unknown = newRow?.properties[property.id]?.value;
      if (oldValue === newValue) continue;
      const previousRowIds = readReferences(oldValue).map(({ id }) => id);
      const nextRowIds = readReferences(newValue).map(({ id }) => id);
      if (
        previousRowIds.length === nextRowIds.length &&
        previousRowIds.every((id) => nextRowIds.includes(id))
      )
        continue;
      changes.push({
        sourcePropertyId: property.id,
        sourceRowId,
        targetPropertyId: config.reciprocalPropertyId!,
        previousRowIds,
        nextRowIds,
      });
    }
  }
  return changes;
}

function updateReciprocalCell<T extends Row>(
  row: T,
  { targetPropertyId, sourceRowId }: RelationChange,
  isLinked: boolean,
): T {
  const existing = row.properties[targetPropertyId];
  const references = readReferences(existing?.value);
  if (references.some(({ id }) => id === sourceRowId) === isLinked) return row;

  const value = isLinked
    ? [...references, { id: sourceRowId, name: "" }]
    : references.filter(({ id }) => id !== sourceRowId);
  return {
    ...row,
    properties: {
      ...row.properties,
      [targetPropertyId]: { id: existing?.id ?? v4(), value },
    },
  };
}

/** Mirror relation changes on the reciprocal property. Safe to apply again. */
export function applyRelationChanges<T extends Row>(
  rows: T[],
  changes: readonly RelationChange[],
): T[] {
  if (!changes.length) return rows;
  const positions = new Map(rows.map(({ id }, index) => [id, index]));

  let result = rows;
  for (const change of changes) {
    const previous = new Set(change.previousRowIds);
    const next = new Set(change.nextRowIds);
    for (const id of new Set([...previous, ...next])) {
      const isLinked = next.has(id);
      if (previous.has(id) === isLinked) continue;
      const index = positions.get(id);
      if (index === undefined) continue;
      const row = result[index]!;
      const updated = updateReciprocalCell(row, change, isLinked);
      if (row === updated) continue;
      if (result === rows) result = rows.slice();
      result[index] = updated;
    }
  }
  return result;
}
