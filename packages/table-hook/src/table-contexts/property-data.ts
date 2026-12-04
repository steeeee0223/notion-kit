import type { ColumnInfo, Row } from "@/lib/types";
import type { IdConfig } from "@/plugins/id";
import type {
  RelatedDatabase,
  TablePropertySources,
} from "@/plugins/property-sources";
import { readReferences, type PropertyReference } from "@/plugins/references";
import type { RelationConfig } from "@/plugins/relation";

export function getLocalDatabaseId(sources?: TablePropertySources) {
  return sources?.databaseId ?? "self";
}

export function getLocalDatabase(
  sources: TablePropertySources | undefined,
  properties: readonly ColumnInfo[],
  rows: readonly Row[],
): RelatedDatabase {
  return {
    id: getLocalDatabaseId(sources),
    name: sources?.databaseName ?? "This table",
    properties: [...properties],
    rows,
  };
}

export function getRelatedDatabase(
  databaseId: string,
  local: RelatedDatabase,
  sources?: TablePropertySources,
) {
  return databaseId === local.id
    ? local
    : sources?.databases?.find((database) => database.id === databaseId);
}

export function getRelatedRowOptions(
  database: RelatedDatabase,
): PropertyReference[] {
  const title = database.properties.find(
    ({ type, isDeleted }) => type === "title" && !isDeleted,
  );
  return database.rows.map(({ id, properties }) => {
    const name: unknown = title && properties[title.id]?.value;
    return {
      id,
      name: (typeof name === "string" && name.trim()) || "Untitled",
    };
  });
}

export function nextRowSequence(rows: readonly Row[], minimum = 1) {
  return rows.reduce(
    (next, { sequence }) =>
      sequence && sequence >= next ? sequence + 1 : next,
    minimum,
  );
}

export function assignRowSequences<T extends Row>(
  rows: T[],
  minimum = 1,
  allocate?: TablePropertySources["allocateRowNumber"],
): T[] {
  if (rows.every(({ sequence }) => sequence !== undefined)) return rows;
  let next = nextRowSequence(rows, minimum);
  const sequences = new Map<string, number>();
  const allocated = new Set(rows.map(({ sequence }) => sequence));
  for (const row of rows
    .filter(({ sequence }) => sequence === undefined)
    .sort((a, b) => a.createdAt - b.createdAt)) {
    const sequence = allocate?.(row.id, next) ?? next;
    if (
      !Number.isSafeInteger(sequence) ||
      sequence < 1 ||
      allocated.has(sequence)
    )
      throw new Error("Invalid row sequence returned by the allocator");
    sequences.set(row.id, sequence);
    allocated.add(sequence);
    next = Math.max(next, sequence + 1);
  }
  return rows.map((row) =>
    row.sequence === undefined
      ? { ...row, sequence: sequences.get(row.id) }
      : row,
  );
}

export function reuseRowSequences<T extends Row>(
  rows: T[],
  previous: readonly T[],
): T[] {
  if (rows.every(({ sequence }) => sequence !== undefined)) return rows;
  const previousSequences = new Map(
    previous.map(({ id, sequence }) => [id, sequence]),
  );
  const assigned = new Set(rows.map(({ sequence }) => sequence));
  return rows.map((row) => {
    if (row.sequence !== undefined) return row;
    const sequence = previousSequences.get(row.id);
    return sequence === undefined || assigned.has(sequence)
      ? row
      : { ...row, sequence };
  });
}

const projectedTypes = new Set([
  "id",
  "person",
  "created-by",
  "last-edited-by",
  "location",
  "relation",
]);

export function hasProjectedPropertyValue(type: string) {
  return projectedTypes.has(type);
}

export interface RowProjectionContext {
  /** Every property of this table, used to resolve self relations. Defaults to the projected columns. */
  columns?: readonly ColumnInfo[];
  sources?: TablePropertySources;
  /** Rows of this table, used to resolve self relations. */
  rows?: readonly Row[];
}

/** Whether a relation links rows of this table, so projection reads its rows. */
export function hasLocalRelation(
  columns: readonly ColumnInfo[],
  sources?: TablePropertySources,
) {
  const databaseId = getLocalDatabaseId(sources);
  return columns.some(
    ({ type, isDeleted, config }) =>
      !isDeleted &&
      type === "relation" &&
      (config as RelationConfig).databaseId === databaseId,
  );
}

export function createRowProjector<T extends Row = Row>(
  columns: readonly ColumnInfo[],
  { columns: schema = columns, sources, rows = [] }: RowProjectionContext = {},
) {
  const properties = columns.filter(
    ({ type, isDeleted }) => !isDeleted && hasProjectedPropertyValue(type),
  );
  if (properties.length === 0) return undefined;

  const people = new Map(sources?.people?.map((person) => [person.id, person]));
  const cache = new WeakMap<T, T>();
  const local = getLocalDatabase(sources, schema, rows);
  const relatedRows = new Map<
    RelatedDatabase,
    Map<string, PropertyReference>
  >();
  const resolve = (
    references: PropertyReference[],
    options: Map<string, PropertyReference>,
  ) => references.map((reference) => options.get(reference.id) ?? reference);
  function project(row: Row, property: ColumnInfo): unknown {
    const data: unknown = row.properties[property.id]?.value;
    switch (property.type) {
      case "id": {
        const { prefix } = property.config as IdConfig;
        return row.sequence ? { number: row.sequence, prefix } : null;
      }
      case "person":
        return resolve(readReferences(data), people);
      case "created-by":
        return row.createdBy ? resolve([row.createdBy], people) : [];
      case "last-edited-by":
        return row.lastEditedBy ? resolve([row.lastEditedBy], people) : [];
      case "location":
        return data ?? null;
      case "relation": {
        const { databaseId } = property.config as RelationConfig;
        const references = readReferences(data);
        if (!references.length) return references;
        const database = getRelatedDatabase(databaseId, local, sources);
        if (!database) return references;
        let options = relatedRows.get(database);
        if (!options) {
          options = new Map(
            getRelatedRowOptions(database).map((option) => [option.id, option]),
          );
          relatedRows.set(database, options);
        }
        return resolve(references, options);
      }
      default:
        return data;
    }
  }
  return (row: T): T => {
    const cached = cache.get(row);
    if (cached) return cached;

    const cells = { ...row.properties };
    for (const property of properties) {
      cells[property.id] = {
        id: row.properties[property.id]?.id ?? `${row.id}:${property.id}`,
        value: project(row, property),
      };
    }
    const projected = { ...row, properties: cells };
    cache.set(row, projected);
    return projected;
  };
}
