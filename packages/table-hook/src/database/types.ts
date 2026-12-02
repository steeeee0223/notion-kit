import type { CellPlugin } from "@notion-kit/table-hook/plugins";
import type { IconData } from "@notion-kit/ui/icon-block";

import type { TableViewState } from "@/features/menu";
import type { ColumnDefs } from "@/lib/types";
import type {
  DataResourceAction,
  PropertiesResourceAction,
  ResourceChangeHandler,
  TableAction,
  ViewResourceAction,
} from "@/table-contexts/actions";
import type { TableState } from "@/table-contexts/types";

export interface DataSource<
  TPlugins extends CellPlugin[] = CellPlugin[],
> extends TableState<TPlugins> {
  id: string;
  name: string;
  icon?: IconData | null;
}

export interface DatabaseView {
  id: string;
  /** An empty name displays the current layout label. */
  name: string;
  /** Uses the current layout icon when empty. */
  icon?: IconData | null;
  description?: string;
  dataSourceId: string;
  view: TableViewState;
  /** Property order and display overrides for this view. */
  propertyLayout?: Pick<
    ColumnDefs[number],
    "id" | "width" | "hidden" | "wrapped"
  >[];
  rowOrder?: string[];
}

export type DatabaseViewMeta = Partial<
  Pick<DatabaseView, "name" | "icon" | "description">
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
    }
  | {
      database?: never;
      defaultDatabase: DatabaseState<TPlugins>;
    };

type ActiveViewProps =
  | {
      activeViewId: string;
      defaultActiveViewId?: never;
    }
  | {
      activeViewId?: never;
      defaultActiveViewId?: string;
    };

export type DatabaseProps<TPlugins extends CellPlugin[] = CellPlugin[]> =
  DatabaseResourceProps<TPlugins> &
    ActiveViewProps & {
      onDatabaseChange?: ResourceChangeHandler<
        DatabaseState<TPlugins>,
        DatabaseAction
      >;
      onActiveViewChange?: (viewId: string) => void;
    };
