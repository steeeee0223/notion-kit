import {
  useDatabase,
  type DatabaseProps,
  type TableProps,
} from "@notion-kit/table-hook";
import type { CellPlugin } from "@notion-kit/table-hook/plugins";

import type { EditLogProps } from "@/edit-log/types";
import type { DefaultPlugins, TablePluginPair } from "@/plugins";
import { TableView } from "@/table-contexts";

import { DatabaseContext, type DatabaseCtx } from "./database-context";

export type DatabaseComponentProps<
  TPlugins extends CellPlugin[] = DefaultPlugins,
> = DatabaseProps<TPlugins> &
  Pick<
    TableProps<TPlugins>,
    | "children"
    | "defaultColumn"
    | "getRowUrl"
    | "propertySources"
    | "weekStartsOn"
  > &
  EditLogProps & {
    plugins?: TablePluginPair<TPlugins>;
  };

/**
 * @summary Table views over one or more data sources
 */
export function Database<TPlugins extends CellPlugin[] = DefaultPlugins>(
  props: DatabaseComponentProps<TPlugins>,
) {
  const ctx = useDatabase<TPlugins>(props);
  const {
    database: _database,
    defaultDatabase: _defaultDatabase,
    onDatabaseChange: _onDatabaseChange,
    activeViewId: _activeViewId,
    defaultActiveViewId: _defaultActiveViewId,
    onActiveViewChange: _onActiveViewChange,
    ...tableProps
  } = props;
  const { activeView, table } = ctx;

  return (
    <DatabaseContext value={ctx as unknown as DatabaseCtx}>
      <TableView<TPlugins>
        // Remount per view to reset table-local state such as sorting.
        key={activeView.id}
        {...tableProps}
        {...table}
      />
    </DatabaseContext>
  );
}
