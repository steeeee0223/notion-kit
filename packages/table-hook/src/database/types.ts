import type { CellPlugin } from "@notion-kit/table-hook/plugins";
import type { IconData } from "@notion-kit/ui/icon-block";

import type { TableViewState } from "@/features/menu";
import type { ColumnDefs } from "@/lib/types";
import type {
  DataResourceAction,
  PropertiesResourceAction,
  ResourceChange,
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
      "database.source.row.create",
      { dataSourceId: string; rowId: string; nextPosition: number }
    >
  | TableAction<
      "database.table.change",
      { viewId: string; dataSourceId: string; action: DatabaseTableAction }
    >;

export type DatabaseUpdate<TPlugins extends CellPlugin[] = CellPlugin[]> = (
  previous: DatabaseState<TPlugins>,
) => ResourceChange<DatabaseState<TPlugins>, DatabaseAction> | undefined;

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
  ActiveViewProps & {
    database: DatabaseState<TPlugins>;
    /** Apply the update to the latest database. Omit this to make it read-only. */
    onDatabaseChange?: (update: DatabaseUpdate<TPlugins>) => void;
    onActiveViewChange?: (viewId: string) => void;
  };
