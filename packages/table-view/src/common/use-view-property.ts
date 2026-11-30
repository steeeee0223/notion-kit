import { useEffect, useRef } from "react";
import { v4 } from "uuid";

import type { ColumnInfo, Row } from "@notion-kit/table-hook";

import { useTableViewCtx } from "@/table-contexts";

export function isUsableViewProperty(type: string) {
  return (property: ColumnInfo) =>
    property.type === type && !property.hidden && !property.isDeleted;
}

/** The persisted property when it is still usable, else the first usable one. */
export function resolveViewProperty(
  properties: ColumnInfo[],
  type: string,
  persistedId: string | null,
) {
  const isUsable = isUsableViewProperty(type);
  return (
    properties.find(
      (property) => property.id === persistedId && isUsable(property),
    ) ??
    properties.find(isUsable) ??
    null
  );
}

export interface ViewPropertyResources {
  columnOrder: string[];
  columnsInfo: Record<string, ColumnInfo>;
  locked: boolean;
}

export interface ViewPropertyOptions {
  /** Property type the layout projects, such as `date` or `location`. */
  type: string;
  persistedId: string | null;
  setProperty: (propertyId: string, operationId?: string) => void;
  /** Name of the property created when none is usable. */
  name: string;
  getInitialValue?: (row: Row) => unknown;
}

export type ViewPropertyResolution =
  | { status: "ready"; property: ColumnInfo }
  | { status: "pending"; property: null }
  | { status: "locked-empty"; property: null };

/**
 * Resolves the property a layout is projected by. An unlocked view persists
 * the fallback property, or creates one when no property is usable.
 */
export function useViewProperty(
  resources: ViewPropertyResources,
  {
    type,
    persistedId,
    setProperty,
    name,
    getInitialValue,
  }: ViewPropertyOptions,
): ViewPropertyResolution {
  const { table } = useTableViewCtx();
  const pendingRef = useRef(false);
  const properties = resources.columnOrder.flatMap((id) =>
    resources.columnsInfo[id] ? [resources.columnsInfo[id]] : [],
  );
  const resolvedProperty = resolveViewProperty(properties, type, persistedId);
  const persistedProperty =
    resolvedProperty?.id === persistedId ? resolvedProperty : null;

  useEffect(() => {
    if (persistedProperty) {
      pendingRef.current = false;
      return;
    }
    if (resources.locked || pendingRef.current) return;
    pendingRef.current = true;
    const operationId = v4();
    if (resolvedProperty) {
      setProperty(resolvedProperty.id, operationId);
      return;
    }
    const propertyId = v4();
    table.addColumnInfo({
      id: propertyId,
      name: table.generateUniqueColumnName(name),
      type,
      operationId,
      getInitialValue,
    });
    setProperty(propertyId, operationId);
  }, [
    persistedProperty,
    resolvedProperty,
    resources.locked,
    table,
    type,
    setProperty,
    name,
    getInitialValue,
  ]);

  if (persistedProperty)
    return { status: "ready", property: persistedProperty };
  if (resources.locked && resolvedProperty)
    return { status: "ready", property: resolvedProperty };
  return {
    status: resources.locked ? "locked-empty" : "pending",
    property: null,
  };
}
