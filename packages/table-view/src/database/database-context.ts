import { createContext, use, useState } from "react";
import { atom, useAtom } from "jotai";

import type { useDatabase } from "@notion-kit/table-hook";

export type DatabaseCtx = ReturnType<typeof useDatabase>;

export const DatabaseContext = createContext<DatabaseCtx | null>(null);

/** Returns `null` when the table view is used as a standalone data source. */
export function useDatabaseCtx() {
  return use(DatabaseContext);
}

export function useDatabaseUiState<T>(initialValue: T) {
  const [state] = useState(() => atom(initialValue));
  return useAtom(state);
}
