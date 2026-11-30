import type { TableFilterState } from "@/features/filtering";
import type { TableViewState } from "@/features/menu";
import type { PluginMethodState } from "@/features/plugin-methods";
import type { ColumnInfo, Row } from "@/lib/types";

export interface TableAction<TType extends string, TPayload> {
  id: string;
  type: TType;
  payload: TPayload;
}

export interface ResourceChange<TResource, TAction> {
  next: TResource;
  action: TAction;
}

export type ResourceChangeHandler<TResource, TAction> = (
  change: ResourceChange<TResource, TAction>,
) => unknown;

export type ResourceActionFactory<TResource, TAction> = (
  previous: TResource,
  next: TResource,
) => TAction;

export type ResourceChangeFn<TResource, TAction> = (
  updater: TResource | ((previous: TResource) => TResource),
  action: TAction | ResourceActionFactory<TResource, TAction>,
) => void;

type CellUpdateTarget =
  { rowId: string; rowIds?: never } | { rowId?: never; rowIds: string[] };

export type DataResourceAction =
  | TableAction<
      "data.cell.update",
      CellUpdateTarget & {
        propertyId: string;
        previousValue?: unknown;
        nextValue?: unknown;
      }
    >
  | TableAction<
      "data.row.create",
      { rowId: string; nextPosition: number; groupId?: string }
    >
  | TableAction<
      "data.row.update",
      { rowId: string; previous: Partial<Row>; next: Partial<Row> }
    >
  | TableAction<
      "data.row.delete",
      {
        rowIds: string[];
        previousPositions: { rowId: string; index: number }[];
      }
    >
  | TableAction<
      "data.row.duplicate",
      { sourceRowId: string; rowId: string; nextPosition: number }
    >
  | TableAction<
      "data.rows.duplicate",
      {
        duplicates: {
          sourceRowId: string;
          rowId: string;
          nextPosition: number;
        }[];
      }
    >
  | TableAction<
      "data.row.move",
      {
        rowId: string;
        previousPosition: number;
        nextPosition: number;
        grouping?: {
          propertyId: string;
          previousValue: unknown;
          nextValue: unknown;
        };
      }
    >;

export type PropertiesResourceAction =
  | TableAction<
      "properties.create",
      { propertyId: string; nextPosition: number; property: ColumnInfo }
    >
  | TableAction<
      "properties.update",
      {
        propertyId: string;
        previous: Partial<ColumnInfo>;
        next: Partial<ColumnInfo>;
      }
    >
  | TableAction<
      "properties.delete",
      { propertyId: string; previousPosition: number }
    >
  | TableAction<"properties.restore", { propertyId: string }>
  | TableAction<
      "properties.duplicate",
      { sourcePropertyId: string; propertyId: string; nextPosition: number }
    >
  | TableAction<
      "properties.move",
      { propertyId: string; previousPosition: number; nextPosition: number }
    >
  | TableAction<
      "properties.resize",
      { propertyId: string; previousWidth?: string; nextWidth?: string }
    >
  | TableAction<
      "properties.visibility.change",
      {
        propertyIds: string[];
        previousHidden: Record<string, boolean>;
        nextHidden: Record<string, boolean>;
      }
    >
  | TableAction<
      "properties.type.change",
      { propertyId: string; previousType: string; nextType: string }
    >;

export type ViewResourceAction =
  | TableAction<
      "view.filters.change",
      {
        previousFilters: TableFilterState | undefined;
        nextFilters: TableFilterState | undefined;
      }
    >
  | TableAction<
      "view.layout.change",
      {
        previousLayout: TableViewState["layout"];
        nextLayout: TableViewState["layout"];
        previousRange?: NonNullable<TableViewState["dateView"]>["range"];
        nextRange?: NonNullable<TableViewState["dateView"]>["range"];
      }
    >
  | TableAction<
      "view.lock.change",
      { previousLocked?: boolean; nextLocked?: boolean }
    >
  | TableAction<
      "view.row_display.change",
      {
        previousRowView: TableViewState["rowView"];
        nextRowView: TableViewState["rowView"];
      }
    >
  | TableAction<
      "view.opened_row.change",
      {
        previousRowId: string | null;
        nextRowId: string | null;
        previousRowView: TableViewState["rowView"];
        nextRowView: TableViewState["rowView"];
      }
    >
  | TableAction<
      "view.date_view_range.change",
      {
        previousRange: NonNullable<TableViewState["dateView"]>["range"];
        nextRange: NonNullable<TableViewState["dateView"]>["range"];
      }
    >
  | TableAction<
      "view.date_view_property.change",
      {
        previousDatePropertyId: string | null;
        nextDatePropertyId: string | null;
      }
    >
  | TableAction<
      "view.map_view_property.change",
      {
        previousLocationPropertyId: string | null;
        nextLocationPropertyId: string | null;
      }
    >
  | TableAction<
      "view.plugin_sorting_method.change",
      {
        propertyId: string;
        previousMethodId?: string;
        nextMethodId?: string;
      }
    >
  | TableAction<
      "view.plugin_grouping_method.change",
      {
        propertyId: string;
        previousMethodId?: string;
        nextMethodId?: string;
      }
    >
  | TableAction<
      "view.group_sort.change",
      {
        previousGroupSort: PluginMethodState["groupSort"];
        nextGroupSort: PluginMethodState["groupSort"];
      }
    >;

export function serializeResourceAction<TResource, TAction>(
  change: ResourceChange<TResource, TAction>,
) {
  return change.action;
}
