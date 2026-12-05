import { getRelatedRowOptions } from "../property-sources";
import {
  firstReferenceText,
  referenceFiltering,
  referenceMethods,
  referenceText,
  type PropertyReference,
} from "../references";
import type { CellPlugin } from "../types";
import { genericCounting } from "../utils";

export interface RelationConfig {
  databaseId: string;
  limit: "one" | "unlimited";
  reciprocalPropertyId?: string;
}
export type RelationPlugin = CellPlugin<
  "relation",
  PropertyReference[],
  RelationConfig
>;

export function relation(): RelationPlugin {
  const isEmpty = (data: PropertyReference[]) => data.length === 0;
  const { sorting, grouping } = referenceMethods<RelationConfig>();
  return {
    id: "relation",
    default: { data: [], config: { databaseId: "", limit: "unlimited" } },
    fromValue: () => [],
    toValue: firstReferenceText,
    toTextValue: referenceText,
    isEmpty,
    sorting,
    // Like select, rows group by their first value.
    grouping: {
      defaultMethod: "value",
      methods: grouping.methods
        .slice(0, 1)
        .map((exact) => ({ ...exact, id: "value", name: "Value" })),
    },
    counting: genericCounting(isEmpty),
    filtering: referenceFiltering<RelationConfig>(({ config, sources }) => {
      const databaseId = (config as RelationConfig).databaseId;
      const target = sources?.databases?.find(({ id }) => id === databaseId);
      return target ? getRelatedRowOptions(target) : [];
    }, true),
  };
}
