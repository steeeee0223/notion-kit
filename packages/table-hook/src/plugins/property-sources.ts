import type { IconData } from "@notion-kit/ui/icon-block";

import type { PropertyReference } from "@/lib/property-reference";
import type { ColumnDefs, Row } from "@/lib/types";

import type { LocationValue } from "./location";

export interface RelatedDatabase {
  id: string;
  name: string;
  icon?: IconData | null;
  properties: readonly ColumnDefs[number][];
  rows: readonly Row[];
  /** Adds a row with the title to this database and returns its reference. */
  createRow?: (title: string) => PropertyReference | undefined;
}

export interface TablePropertySources {
  databaseId?: string;
  databaseName?: string;
  people?: readonly PropertyReference[];
  currentActor?: PropertyReference;
  databases?: readonly RelatedDatabase[];
  /** Reserve and persist a sequence number for controlled/shared databases. */
  allocateRowNumber?: (rowId: string, minimum: number) => number;
  searchLocations?: (
    query: string,
    signal: AbortSignal,
  ) => Promise<readonly LocationValue[]>;
  reverseGeocode?: (
    coordinates: NonNullable<LocationValue["coordinates"]>,
    signal: AbortSignal,
  ) => Promise<LocationValue | null>;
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
