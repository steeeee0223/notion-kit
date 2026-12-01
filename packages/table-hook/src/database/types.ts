import type { CellPlugin } from "@notion-kit/table-hook/plugins";
import type { IconData } from "@notion-kit/ui/icon-block";

import type { ColumnDefs, Row } from "@/lib/types";
import type {
  DataResourceAction,
  PropertiesResourceAction,
  ResourceChangeHandler,
  TableAction,
  ViewResourceAction,
} from "@/table-contexts/actions";
import type { PartialTableViewState } from "@/table-contexts/types";

export interface DataSource<TPlugins extends CellPlugin[] = CellPlugin[]> {
  id: string;
  name: string;
  icon?: IconData | null;
  properties: ColumnDefs<TPlugins>;
  data: Row<TPlugins>[];
}

/** Property settings owned by a view rather than its data source. */
export type ViewPropertyLayout = Pick<
  ColumnDefs[number],
  "width" | "hidden" | "wrapped"
>;

export interface DatabaseView {
  id: string;
  /** Falls back to the layout label when empty. */
  name?: string;
  /** Falls back to the layout icon when empty. */
  icon?: IconData | null;
  description?: string;
  dataSourceId: string;
  view?: PartialTableViewState;
  propertyOrder?: string[];
  properties?: Record<string, ViewPropertyLayout>;
  rowOrder?: string[];
}

export type DatabaseViewMeta = Pick<
  DatabaseView,
  "name" | "icon" | "description"
>;

export interface DatabaseState<TPlugins extends CellPlugin[] = CellPlugin[]> {
  views: DatabaseView[];
  dataSources: DataSource<TPlugins>[];
}

export type DatabaseTableAction =
  DataResourceAction | PropertiesResourceAction | ViewResourceAction;

export type DatabaseAction =
  | TableAction<
      "database.view.create",
      { viewId: string; dataSourceId: string; nextPosition: number }
    >
  | TableAction<
      "database.view.duplicate",
      { sourceViewId: string; viewId: string; nextPosition: number }
    >
  | TableAction<
      "database.view.update",
      {
        viewId: string;
        previous: DatabaseViewMeta;
        next: DatabaseViewMeta;
      }
    >
  | TableAction<
      "database.view.delete",
      { viewId: string; previousPosition: number }
    >
  | TableAction<
      "database.view.move",
      { viewId: string; previousPosition: number; nextPosition: number }
    >
  | TableAction<
      "database.view.source.change",
      {
        viewId: string;
        previousDataSourceId: string;
        nextDataSourceId: string;
      }
    >
  | TableAction<
      "database.source.create",
      { dataSourceId: string; viewId: string; nextPosition: number }
    >
  | TableAction<
      "database.table.change",
      { viewId: string; dataSourceId: string; action: DatabaseTableAction }
    >;

type DatabaseResourceProps<TPlugins extends CellPlugin[]> =
  | {
      database: DatabaseState<TPlugins>;
      defaultDatabase?: never;
      onDatabaseChange?: ResourceChangeHandler<
        DatabaseState<TPlugins>,
        DatabaseAction
      >;
    }
  | {
      database?: never;
      defaultDatabase: DatabaseState<TPlugins>;
      onDatabaseChange?: ResourceChangeHandler<
        DatabaseState<TPlugins>,
        DatabaseAction
      >;
    };

type ActiveViewProps =
  | {
      activeViewId: string;
      defaultActiveViewId?: never;
      onActiveViewChange?: (viewId: string) => void;
    }
  | {
      activeViewId?: never;
      defaultActiveViewId?: string;
      onActiveViewChange?: (viewId: string) => void;
    };

export type DatabaseProps<TPlugins extends CellPlugin[] = CellPlugin[]> =
  DatabaseResourceProps<TPlugins> & ActiveViewProps;
