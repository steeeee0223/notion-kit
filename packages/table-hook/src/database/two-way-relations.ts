import type { CellPlugin } from "@notion-kit/table-hook/plugins";

import type { ColumnDefs, ColumnInfo } from "@/lib/types";
import { getUniqueName } from "@/lib/utils";
import type { RelationConfig } from "@/plugins/relation";
import {
  applyRelationChanges,
  getRelationChanges,
} from "@/table-contexts/relation-sync";

import type { DatabaseState, DataSource } from "./types";

type Property = ColumnDefs[number];

function relationConfig(property: Property | undefined) {
  return property?.type === "relation" && !property.isDeleted
    ? (property.config as RelationConfig | undefined)
    : undefined;
}

/** The reverse property each two-way relation of a data source keeps on the target. */
function reciprocals(dataSource: DataSource, targetId: string) {
  const result = new Map<string, Property>();
  for (const property of dataSource.properties) {
    const config = relationConfig(property);
    if (config?.databaseId === targetId && config.reciprocalPropertyId)
      result.set(config.reciprocalPropertyId, property);
  }
  return result;
}

function updateTarget<TPlugins extends CellPlugin[]>(
  target: DataSource<TPlugins>,
  before: DataSource<TPlugins>,
  after: DataSource<TPlugins>,
): DataSource<TPlugins> {
  const previous = reciprocals(before, target.id);
  const next = reciprocals(after, target.id);
  let { properties, data } = target;

  // Archive reverse properties whose relation is no longer two-way.
  for (const id of previous.keys()) {
    if (next.has(id)) continue;
    properties = properties.map((property) =>
      property.id === id && !property.isDeleted
        ? { ...property, isDeleted: true }
        : property,
    );
  }

  // Add the reverse property of new two-way relations, linking the rows
  // those relations already link.
  const added: Record<string, ColumnInfo> = {};
  for (const [id, relation] of next) {
    if (properties.some((property) => property.id === id)) continue;
    properties = [
      ...properties,
      {
        id,
        name: getUniqueName(
          after.name,
          properties.map(({ name }) => name),
        ),
        type: "relation",
        config: {
          databaseId: after.id,
          limit: "unlimited",
          reciprocalPropertyId: relation.id,
        } satisfies RelationConfig,
      } as (typeof properties)[number],
    ];
    added[relation.id] = relation as ColumnInfo;
  }
  data = applyRelationChanges(
    data,
    getRelationChanges([], after.data, added, target.id),
  );

  // Mirror link changes on the reverse properties.
  if (before.data !== after.data) {
    const relations = Object.fromEntries(
      [...next.values()].map((property) => [property.id, property]),
    ) as Record<string, ColumnInfo>;
    data = applyRelationChanges(
      data,
      getRelationChanges(before.data, after.data, relations, target.id),
    );
  }

  return properties === target.properties && data === target.data
    ? target
    : { ...target, properties, data };
}

/**
 * @summary Keeps two-way relations between data sources in sync
 * @description After a data source changes, adds or archives the reverse
 * properties of its two-way relations on the related data sources, and links
 * or unlinks their rows the same way.
 */
export function syncTwoWayRelations<TPlugins extends CellPlugin[]>(
  previous: DatabaseState<TPlugins>,
  next: DatabaseState<TPlugins>,
  dataSourceId: string,
): DatabaseState<TPlugins> {
  const before = previous.dataSources.find(({ id }) => id === dataSourceId);
  const after = next.dataSources.find(({ id }) => id === dataSourceId);
  if (!before || !after || before === after) return next;
  const dataSources = next.dataSources.map((dataSource) =>
    dataSource.id === dataSourceId
      ? dataSource
      : updateTarget(dataSource, before, after),
  );
  return dataSources.some(
    (dataSource, index) => dataSource !== next.dataSources[index],
  )
    ? { ...next, dataSources }
    : next;
}
