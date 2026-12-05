import type { CellPlugin } from "@notion-kit/table-hook/plugins";

import { getUniqueName } from "@/lib/utils";
import type { RelationConfig } from "@/plugins/relation";
import {
  getReciprocalRelations,
  syncRelationRows,
} from "@/table-contexts/relation-sync";

import type { DatabaseState, DataSource } from "./types";

function updateTarget<TPlugins extends CellPlugin[]>(
  target: DataSource<TPlugins>,
  before: DataSource<TPlugins>,
  after: DataSource<TPlugins>,
): DataSource<TPlugins> {
  const previous = getReciprocalRelations(before.properties, target.id);
  const next = getReciprocalRelations(after.properties, target.id);
  if (previous.length === 0 && next.length === 0) return target;

  const nextIds = new Set(next.map(({ reciprocalId }) => reciprocalId));
  const removed = new Set(
    previous
      .map(({ reciprocalId }) => reciprocalId)
      .filter((id) => !nextIds.has(id)),
  );
  let { properties } = target;
  if (removed.size) {
    properties = properties.map((property) =>
      removed.has(property.id) && !property.isDeleted
        ? { ...property, isDeleted: true }
        : property,
    );
  }

  const existingIds = new Set(properties.map(({ id }) => id));
  const added = next.filter(
    ({ reciprocalId }) => !existingIds.has(reciprocalId),
  );
  for (const { propertyId, reciprocalId } of added) {
    const reciprocal = {
      id: reciprocalId,
      name: getUniqueName(
        after.name,
        properties.map(({ name }) => name),
      ),
      type: "relation",
      config: {
        databaseId: after.id,
        limit: "unlimited",
        reciprocalPropertyId: propertyId,
      } satisfies RelationConfig,
    } as (typeof properties)[number];
    properties = [...properties, reciprocal];
  }

  const initialized = syncRelationRows([], after.data, target.data, added);
  const data = syncRelationRows(before.data, after.data, initialized, next);
  return properties === target.properties && data === target.data
    ? target
    : { ...target, properties, data };
}

export function syncTwoWayRelations<TPlugins extends CellPlugin[]>(
  previous: DatabaseState<TPlugins>,
  next: DatabaseState<TPlugins>,
  dataSourceId: string,
): DatabaseState<TPlugins> {
  const before = previous.dataSources.find(({ id }) => id === dataSourceId);
  const after = next.dataSources.find(({ id }) => id === dataSourceId);
  if (!before || !after || before === after) return next;

  const dataSources = next.dataSources.map((source) =>
    source === after ? source : updateTarget(source, before, after),
  );
  return dataSources.some((source, index) => source !== next.dataSources[index])
    ? { ...next, dataSources }
    : next;
}
