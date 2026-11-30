import { useCallback, useEffect, useRef, useState } from "react";

import { useTableViewCtx } from "@/table-contexts";

/** Adds a row and opens it once the data owner accepts it. */
export function useAddRowAndOpen() {
  const { table } = useTableViewCtx();
  const pendingIds = useRef(new Set<string>());
  const [lastProposedRowId, setLastProposedRowId] = useState<string | null>(
    null,
  );
  const data = table.options.data;

  useEffect(() => {
    if (lastProposedRowId === null) return;
    for (const row of data) {
      if (!pendingIds.current.delete(row.id)) continue;
      table.openRow(row.id);
    }
  }, [data, table, lastProposedRowId]);

  return useCallback(
    (initialValues: Record<string, unknown>) => {
      const id = table.addRow({ initialValues });
      pendingIds.current.add(id);
      // A controlled owner may synchronously accept before addRow returns.
      // Reconcile again after registering the returned proposal ID.
      setLastProposedRowId(id);
    },
    [table],
  );
}
