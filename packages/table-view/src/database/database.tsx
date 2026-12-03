import { useMemo } from "react";

import {
  useDatabase,
  type ColumnDefs,
  type DatabaseProps,
  type RelatedDatabase,
  type TablePropertySources,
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
    database,
    onDatabaseChange: _onDatabaseChange,
    activeViewId: _activeViewId,
    defaultActiveViewId: _defaultActiveViewId,
    onActiveViewChange: _onActiveViewChange,
    propertySources,
    ...tableProps
  } = props;
  const { activeView, activeDataSource, table } = ctx;
  const { getRowUrl } = tableProps;
  const sources = useMemo<TablePropertySources>(() => {
    // Data sources of this database are relation targets alongside the application's databases.
    const siblings = database.dataSources.map(
      (dataSource): RelatedDatabase => ({
        id: dataSource.id,
        name: dataSource.name,
        icon: dataSource.icon,
        properties: dataSource.properties as ColumnDefs,
        rows: dataSource.data,
        getRowUrl,
      }),
    );
    const ids = new Set(siblings.map(({ id }) => id));
    return {
      ...propertySources,
      databaseId: activeDataSource.id,
      databaseName: activeDataSource.name,
      databases: [
        ...siblings,
        ...(propertySources?.databases?.filter(({ id }) => !ids.has(id)) ?? []),
      ],
    };
  }, [
    activeDataSource.id,
    activeDataSource.name,
    database.dataSources,
    getRowUrl,
    propertySources,
  ]);

  return (
    <DatabaseContext value={ctx as unknown as DatabaseCtx}>
      <TableView<TPlugins>
        // Remount per view to reset table-local state such as sorting.
        key={activeView.id}
        {...tableProps}
        propertySources={sources}
        {...table}
      />
    </DatabaseContext>
  );
}
