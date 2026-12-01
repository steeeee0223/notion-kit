import { createContext, use } from "react";

import type { useDatabase } from "@notion-kit/table-hook";

export type DatabaseCtx = ReturnType<typeof useDatabase>;

export const DatabaseContext = createContext<DatabaseCtx | null>(null);

/** Returns `null` when the table view is used as a standalone data source. */
export function useDatabaseCtx() {
  return use(DatabaseContext);
}
