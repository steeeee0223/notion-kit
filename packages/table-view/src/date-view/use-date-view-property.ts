import type { Row, TableViewState } from "@notion-kit/table-hook";

import {
  useViewProperty,
  type ViewPropertyResources,
} from "@/common/use-view-property";
import { useTableViewCtx } from "@/table-contexts";

export interface DateViewResources extends ViewPropertyResources {
  dateView: NonNullable<TableViewState["dateView"]>;
}

export function useDateViewProperty(
  resources: DateViewResources,
  initialization: { name: string; getInitialValue?: (row: Row) => unknown },
) {
  const { table } = useTableViewCtx();
  return useViewProperty(resources, {
    type: "date",
    persistedId: resources.dateView.datePropertyId,
    setProperty: table.setDateViewDateProperty,
    ...initialization,
  });
}
