import { useMemo } from "react";

import { getLocalDatabase } from "@notion-kit/table-hook";

import { useTableViewCtx } from "./table-view-provider";

/**
 * @summary This table and the application's databases as relation targets
 */
export function useRelatedDatabases() {
  const context = useTableViewCtx();
  const { table, propertySources } = context;
  const columnsInfo = table.atoms.columnsInfo.get();
  const rows = table.options.data;
  const local = useMemo(
    () => getLocalDatabase(propertySources, Object.values(columnsInfo), rows),
    [propertySources, columnsInfo, rows],
  );
  return {
    ...context,
    local,
    databases: [
      local,
      ...(propertySources?.databases?.filter(({ id }) => id !== local.id) ??
        []),
    ],
  };
}
