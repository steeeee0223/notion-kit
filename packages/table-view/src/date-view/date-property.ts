import { z } from "zod";

import type { ColumnInfo } from "@notion-kit/table-hook";
import { resolveTimeZone } from "@notion-kit/utils";

const timeZoneConfig = z.object({ tz: z.string().optional() });

export function getDatePropertyTimeZone(property: ColumnInfo) {
  const config = timeZoneConfig.safeParse(property.config);
  return resolveTimeZone(config.success ? config.data.tz : undefined);
}
