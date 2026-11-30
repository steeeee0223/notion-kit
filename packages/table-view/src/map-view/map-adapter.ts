import type { Row } from "@notion-kit/table-hook";
import { locationValueSchema } from "@notion-kit/table-hook/plugins";

/** The row's place when it has coordinates to pin on the map. */
export function toMapPlace(row: Row, propertyId: string) {
  const parsed = locationValueSchema.safeParse(
    row.properties[propertyId]?.value,
  );
  if (!parsed.success || !parsed.data.coordinates) return null;
  return { ...parsed.data, coordinates: parsed.data.coordinates };
}
