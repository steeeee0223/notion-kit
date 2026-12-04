import type { Updater } from "@tanstack/react-table";

import type { ComparableValue } from "@notion-kit/table-hook/plugins";

import type { _TableInstance } from "@/features/types";
import type { ColumnInfo, Row } from "@/lib/types";
import { insertAt } from "@/lib/utils";
import { createRowProjector } from "@/table-contexts/property-data";

export function createIdsUpdater(
  targetId: string,
  at?: { id: string; side: "left" | "right" },
): Updater<string[]> {
  return (prev) => {
    if (at === undefined) return [...prev, targetId];
    const idx = prev.indexOf(at.id);
    if (idx < 0) return [...prev, targetId];
    return at.side === "right"
      ? insertAt(prev, targetId, idx + 1)
      : insertAt(prev, targetId, idx);
  };
}

export function createGroupId(colId: string, value: ComparableValue): string {
  return `${colId}:${String(value)}`;
}

/**
 * @summary Projects `columns` of `rows` with the table's property sources
 * @param schema Every property of the table, used to resolve self relations
 */
export function createTableRowProjector(
  table: _TableInstance,
  columns: readonly ColumnInfo[],
  rows: readonly Row[],
  schema: readonly ColumnInfo[] = Object.values(table.atoms.columnsInfo.get()),
) {
  return createRowProjector(columns, {
    columns: schema,
    sources: table.options.propertySources,
    rows,
  });
}
