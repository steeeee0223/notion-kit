import type { DragEndEvent } from "@dnd-kit/react";
import type { TableFeature, Updater } from "@tanstack/react-table";
import { functionalUpdate } from "@tanstack/react-table";
import { v4 } from "uuid";

import { getSortableItemsAfterDrag } from "@notion-kit/ui/primitives";

import type { FilterRule } from "@/features/filtering";
import type { _TableInstance } from "@/features/types";
import { createIdsUpdater } from "@/features/utils";
import type { ColumnInfo, PluginType, Row } from "@/lib/types";
import { getDefaultCell, getUniqueName, type Entity } from "@/lib/utils";
import type {
  CellPlugin,
  InferConfig,
  InferData,
  InferPlugin,
  RelationConfig,
  UnknownCellPlugin,
} from "@/plugins";
import { getFilterOperators } from "@/plugins/utils";
import type {
  DataResourceAction,
  PropertiesResourceAction,
  ResourceChangeFn,
} from "@/table-contexts";
import { createRowProjector } from "@/table-contexts/property-data";

export type ColumnsInfoState<TPlugins extends CellPlugin[] = CellPlugin[]> =
  Record<string, ColumnInfo<InferPlugin<TPlugins>>>;

export interface ColumnsInfoTableState {
  cellPlugins: Record<string, CellPlugin>;
  /**
   * @field columns information
   * @param key column id
   */
  columnsInfo: ColumnsInfoState;
}

export interface ColumnsInfoOptions {
  onColumnInfoChange?: ResourceChangeFn<
    Entity<ColumnInfo>,
    PropertiesResourceAction
  >;
}

type ColumnMetadata = Partial<Omit<ColumnInfo, "id" | "type" | "isDeleted">> &
  Partial<Record<"id" | "type" | "isDeleted", never>>;

export interface ColumnsInfoTableApi {
  // Column Getters
  getColumnInfo: (colId: string) => ColumnInfo<UnknownCellPlugin>;
  getColumnPlugin: (colId: string) => UnknownCellPlugin;
  /** The title column's ID. Cached until the column order or info changes. */
  getTitleColumnId: () => string;
  getDeletedColumns: () => ColumnInfo[];
  countVisibleColumns: () => number;
  getFilterProperties: () => ColumnInfo[];
  getTitleFilterRule: () =>
    Pick<FilterRule, "propertyId" | "operator"> | undefined;
  // Column Setters
  setColumnInfo: (
    colId: string,
    info: ColumnMetadata,
    action?: PropertiesResourceAction,
  ) => void;
  handleColumnDragEnd: (e: DragEndEvent) => void;
  _addColumnInfo: (
    info: ColumnInfo,
    idsUpdater: Updater<string[]>,
    action: PropertiesResourceAction,
  ) => void;
  addColumnInfo: (payload: {
    id: string;
    name: string;
    type: string;
    width?: string;
    /** Overrides the plugin's default config for the new column. */
    config?: unknown;
    operationId?: string;
    getInitialValue?: (row: Row) => unknown;
    at?: {
      id: string;
      side: "left" | "right";
    };
  }) => void;
  duplicateColumnInfo: (colId: string) => void;
  archiveColumn: (colId: string) => void;
  restoreColumn: (colId: string) => void;
  deleteColumn: (colId: string) => void;
  toggleColumnWrapped: (colId: string, updater: Updater<boolean>) => void;
  setColumnType: <TPlugins extends CellPlugin[]>(
    colId: string,
    type: PluginType<TPlugins>,
  ) => void;
  // Column name checkers
  checkIsUniqueColumnName: (name: string) => boolean;
  generateUniqueColumnName: (initial?: string) => string;
}

export interface ColumnInfoColumnApi {
  getInfo: <
    TPlugin extends CellPlugin = UnknownCellPlugin,
  >() => ColumnInfo<TPlugin>;
  getWidth: () => string;
  getPlugin: <TPlugin extends CellPlugin = UnknownCellPlugin>() => TPlugin;
  handleResizeEnd: () => void;
  updateConfig: <TPlugin extends CellPlugin = UnknownCellPlugin>(
    updater: Updater<InferConfig<TPlugin>>,
  ) => void;
}

export interface ColumnInfoCellApi {
  getInfo: <
    TPlugin extends CellPlugin = UnknownCellPlugin,
  >() => ColumnInfo<TPlugin>;
  getPlugin: <TPlugin extends CellPlugin = UnknownCellPlugin>() => TPlugin;
  getData: <
    TPlugin extends CellPlugin = UnknownCellPlugin,
  >() => InferData<TPlugin>;
  getTextValue: () => string;
  update: <TPlugin extends CellPlugin = UnknownCellPlugin>(
    updater: Updater<InferData<TPlugin>>,
  ) => void;
}

function getPropertyPosition(entity: Entity<ColumnInfo>, propertyId: string) {
  return entity.ids.indexOf(propertyId);
}

function hasIdColumn({ ids, items }: Entity<ColumnInfo>) {
  return ids.some((id) => items[id]?.type === "id");
}

function suggestIdConfig(type: string, databaseName?: string) {
  if (type !== "id" || !databaseName) return;
  return {
    prefix: databaseName
      .trim()
      .split(/\s+/u)
      .map((word) => word[0])
      .join("")
      .toUpperCase(),
  };
}

function createPropertyUpdateAction(
  id: string,
  propertyId: string,
  info: ColumnMetadata,
): PropertiesResourceAction {
  if ("hidden" in info) {
    return {
      id,
      type: "properties.visibility.change",
      payload: {
        propertyIds: [propertyId],
        previousHidden: {},
        nextHidden: { [propertyId]: Boolean(info.hidden) },
      },
    };
  }
  if ("width" in info) {
    return {
      id,
      type: "properties.resize",
      payload: { propertyId, nextWidth: info.width },
    };
  }
  return {
    id,
    type: "properties.update",
    payload: { propertyId, previous: {}, next: info },
  };
}

function updateColumnInfo(
  instance: _TableInstance,
  colId: string,
  updater: (current: ColumnInfo, columns: Entity<ColumnInfo>) => ColumnInfo,
  action: PropertiesResourceAction,
) {
  let changed = false;
  instance.options.onColumnInfoChange?.(
    (prev) => {
      const current = prev.items[colId];
      if (!current) return prev;
      const next = updater(current, prev);
      if (next === current) return prev;
      changed = true;
      return { ...prev, items: { ...prev.items, [colId]: next } };
    },
    (previous, next) => {
      if (action.type === "properties.update") {
        return {
          ...action,
          payload: {
            propertyId: colId,
            previous: previous.items[colId] ?? {},
            next: next.items[colId] ?? {},
          },
        };
      }
      if (action.type === "properties.resize") {
        return {
          ...action,
          payload: {
            propertyId: colId,
            previousWidth: previous.items[colId]?.width,
            nextWidth: next.items[colId]?.width,
          },
        };
      }
      if (action.type === "properties.visibility.change") {
        return {
          ...action,
          payload: {
            propertyIds: [colId],
            previousHidden: {
              [colId]: Boolean(previous.items[colId]?.hidden),
            },
            nextHidden: { [colId]: Boolean(next.items[colId]?.hidden) },
          },
        };
      }
      if (action.type === "properties.delete") {
        return {
          ...action,
          payload: {
            propertyId: colId,
            previousPosition: getPropertyPosition(previous, colId),
          },
        };
      }
      return action;
    },
  );
  return changed;
}

export const ColumnsInfoFeature: TableFeature = {
  getInitialState: (state): ColumnsInfoTableState => {
    return {
      cellPlugins: {},
      columnsInfo: {},
      ...state,
    };
  },

  constructTableAPIs: (table) => {
    const instance = table as unknown as _TableInstance;

    const getColumnVisibilityFromInfo = () => {
      const columnOrder = instance.atoms.columnOrder.get();
      const columnsInfo = instance.atoms.columnsInfo.get();
      return columnOrder.reduce<Record<string, boolean>>((acc, colId) => {
        const info = columnsInfo[colId];
        acc[colId] = !info?.hidden && !info?.isDeleted;
        return acc;
      }, {});
    };

    instance.setColumnVisibility = (updater) => {
      const nextVisibility = functionalUpdate(
        updater,
        getColumnVisibilityFromInfo(),
      );

      queueMicrotask(() => {
        const actionId = v4();
        instance.options.onColumnInfoChange?.(
          (prev) => ({
            ...prev,
            items: Object.fromEntries(
              Object.entries(prev.items).map(([colId, info]) => [
                colId,
                {
                  ...info,
                  hidden: !(nextVisibility[colId] ?? true),
                },
              ]),
            ),
          }),
          (previous, next) => {
            const propertyIds = next.ids.filter(
              (colId) =>
                previous.items[colId]?.hidden !== next.items[colId]?.hidden,
            );
            return {
              id: actionId,
              type: "properties.visibility.change",
              payload: {
                propertyIds,
                previousHidden: Object.fromEntries(
                  propertyIds.map((colId) => [
                    colId,
                    Boolean(previous.items[colId]?.hidden),
                  ]),
                ),
                nextHidden: Object.fromEntries(
                  propertyIds.map((colId) => [
                    colId,
                    Boolean(next.items[colId]?.hidden),
                  ]),
                ),
              },
            };
          },
        );
      });
    };

    /** Column Getters */
    instance.getColumnInfo = (colId) => {
      const info = instance.atoms.columnsInfo.get()[colId];
      if (!info) {
        throw new Error(`[TableView] Column info not found: "${colId}"`);
      }
      return info;
    };
    instance.getColumnPlugin = (colId) => {
      const type = instance.getColumnInfo(colId).type;
      const plugin = instance.atoms.cellPlugins.get()[type];
      if (!plugin) {
        throw new Error(`[TableView] Plugin not found: ${type}`);
      }
      return plugin;
    };
    let titleColumn:
      { columnOrder: string[]; columnsInfo: object; id: string } | undefined;
    instance.getTitleColumnId = () => {
      const columnOrder = instance.atoms.columnOrder.get();
      const columnsInfo = instance.atoms.columnsInfo.get();
      if (
        titleColumn?.columnOrder === columnOrder &&
        titleColumn.columnsInfo === columnsInfo
      ) {
        return titleColumn.id;
      }
      const id = columnOrder.find(
        (colId) => columnsInfo[colId]?.type === "title",
      );
      if (!id) throw new Error("[TableView] Title column not found");
      titleColumn = { columnOrder, columnsInfo, id };
      return id;
    };
    instance.getDeletedColumns = () => {
      const columnOrder = instance.atoms.columnOrder.get();
      const columnsInfo = instance.atoms.columnsInfo.get();
      return columnOrder.reduce<ColumnInfo[]>((acc, colId) => {
        const info = columnsInfo[colId];
        if (!info?.isDeleted) return acc;
        acc.push({ ...info, id: colId });
        return acc;
      }, []);
    };
    instance.countVisibleColumns = () => {
      const columnsInfo = instance.atoms.columnsInfo.get();
      return Object.values(columnsInfo).reduce((acc, info) => {
        if (!info.hidden && !info.isDeleted) acc++;
        return acc;
      }, 0);
    };
    instance.getFilterProperties = () => {
      const columnsInfo = instance.atoms.columnsInfo.get();
      const plugins = instance.atoms.cellPlugins.get();
      return Object.values(columnsInfo).filter(
        (property) =>
          !property.isDeleted &&
          getFilterOperators(plugins[property.type], property.config).length >
            0,
      );
    };
    instance.getTitleFilterRule = () => {
      const titleProperty = instance
        .getFilterProperties()
        .find(({ type }) => type === "title");
      if (!titleProperty) return undefined;
      const operator =
        instance.atoms.cellPlugins.get()[titleProperty.type]?.filtering
          ?.operators[0];
      return operator
        ? { propertyId: titleProperty.id, operator: operator.id }
        : undefined;
    };
    /** Overrides */
    instance.toggleAllColumnsVisible = () => {
      const canHide = instance.countVisibleColumns() > 1;
      const actionId = v4();
      instance.options.onColumnInfoChange?.(
        (prev) => ({
          ...prev,
          items: Object.fromEntries(
            Object.entries(prev.items).map(([colId, info]) => [
              colId,
              info.isDeleted
                ? info
                : {
                    ...info,
                    hidden: info.type === "title" ? false : canHide,
                  },
            ]),
          ),
        }),
        (previous, next) => {
          const propertyIds = next.ids.filter(
            (colId) =>
              previous.items[colId]?.hidden !== next.items[colId]?.hidden,
          );
          return {
            id: actionId,
            type: "properties.visibility.change",
            payload: {
              propertyIds,
              previousHidden: Object.fromEntries(
                propertyIds.map((colId) => [
                  colId,
                  Boolean(previous.items[colId]?.hidden),
                ]),
              ),
              nextHidden: Object.fromEntries(
                propertyIds.map((colId) => [
                  colId,
                  Boolean(next.items[colId]?.hidden),
                ]),
              ),
            },
          };
        },
      );
    };
    /** Column Setters */
    instance.setColumnInfo = (colId, info, action) => {
      const { id: _id, type: _type, isDeleted: _isDeleted, ...metadata } = info;
      if (Object.keys(metadata).length === 0) return;
      updateColumnInfo(
        instance,
        colId,
        (prev) => ({ ...prev, ...metadata }),
        action ?? createPropertyUpdateAction(v4(), colId, metadata),
      );
    };
    instance.handleColumnDragEnd = (e) => {
      const { source, target } = e.operation;
      const hasProjectedIndex =
        source != null &&
        "initialIndex" in source &&
        typeof source.initialIndex === "number" &&
        "index" in source &&
        typeof source.index === "number" &&
        source.index !== source.initialIndex;
      if (
        e.canceled ||
        source?.id == null ||
        target?.id == null ||
        (source.id === target.id && !hasProjectedIndex)
      )
        return;
      const propertyId = String(source.id);
      const actionId = v4();
      instance.options.onColumnInfoChange?.(
        (prev) => {
          return {
            ...prev,
            ids: getSortableItemsAfterDrag(prev.ids, e),
          };
        },
        (previous, next) => ({
          id: actionId,
          type: "properties.move",
          payload: {
            propertyId,
            previousPosition: getPropertyPosition(previous, propertyId),
            nextPosition: getPropertyPosition(next, propertyId),
          },
        }),
      );
    };
    instance._addColumnInfo = (info, idsUpdater, action) => {
      instance.options.onColumnInfoChange?.(
        (prev) => {
          if (info.type === "id" && hasIdColumn(prev)) return prev;
          return {
            ids: functionalUpdate(idsUpdater, prev.ids),
            items: { ...prev.items, [info.id]: info },
          };
        },
        (_previous, next) => {
          if (action.type === "properties.duplicate") {
            return {
              ...action,
              payload: {
                ...action.payload,
                nextPosition: getPropertyPosition(next, info.id),
              },
            };
          }
          if (action.type !== "properties.create") return action;
          return {
            ...action,
            payload: {
              ...action.payload,
              nextPosition: getPropertyPosition(next, info.id),
              property: next.items[info.id]!,
            },
          };
        },
      );
    };
    instance.addColumnInfo = (payload) => {
      const actionId = payload.operationId ?? v4();
      const cellPlugins = instance.atoms.cellPlugins.get();
      const columnsInfo = instance.atoms.columnsInfo.get();
      const { id, name, type, width, at, getInitialValue } = payload;
      if (columnsInfo[id]) {
        throw new Error(`[TableView] Column already exists: "${id}"`);
      }
      const plugin = cellPlugins[type];
      if (!plugin) {
        throw new Error(`[TableView] Plugin not found: ${type}`);
      }
      const config: unknown =
        payload.config ??
        suggestIdConfig(type, instance.options.propertySources?.databaseName) ??
        plugin.default.config;
      const property = { id, name, type, width, config };
      instance._addColumnInfo(property, createIdsUpdater(id, at), {
        id: actionId,
        type: "properties.create",
        payload: {
          propertyId: id,
          nextPosition: -1,
          property,
        },
      });
      // Update all rows
      if (type === "id" || instance.getCellValues().length === 0) return;
      instance.setTableData(
        (prev) =>
          prev.map((row) => {
            const cell = getDefaultCell(plugin);
            return {
              ...row,
              properties: {
                ...row.properties,
                [id]: getInitialValue
                  ? { ...cell, value: getInitialValue(row) }
                  : cell,
              },
            };
          }),
        (_previous, next): DataResourceAction => ({
          id: actionId,
          type: "data.cell.update",
          payload: {
            rowIds: next.map((row) => row.id),
            propertyId: id,
          },
        }),
      );
    };
    instance.duplicateColumnInfo = (colId) => {
      const actionId = v4();
      const cellPlugins = instance.atoms.cellPlugins.get();
      const src = instance.getColumnInfo(colId);
      if (src.type === "id") return;
      const newColId = v4();
      const idsUpdater = createIdsUpdater(newColId, {
        id: colId,
        side: "right",
      });
      instance._addColumnInfo(
        {
          ...src,
          ...(src.type === "relation" && {
            config: {
              ...(src.config as RelationConfig),
              reciprocalPropertyId: undefined,
            },
          }),
          id: newColId,
          name: instance.generateUniqueColumnName(src.name),
        },
        idsUpdater,
        {
          id: actionId,
          type: "properties.duplicate",
          payload: {
            sourcePropertyId: colId,
            propertyId: newColId,
            nextPosition: -1,
          },
        },
      );
      // Update all rows
      instance.setTableData(
        (prev) =>
          prev.map((row) => {
            return {
              ...row,
              properties: {
                ...row.properties,
                [newColId]: getDefaultCell(cellPlugins[src.type]!),
              },
            };
          }),
        (_previous, next): DataResourceAction => ({
          id: actionId,
          type: "data.cell.update",
          payload: {
            rowIds: next.map((row) => row.id),
            propertyId: newColId,
          },
        }),
      );
    };
    instance.archiveColumn = (colId) =>
      updateColumnInfo(
        instance,
        colId,
        (column) =>
          column.isDeleted ? column : { ...column, isDeleted: true },
        {
          id: v4(),
          type: "properties.delete",
          payload: { propertyId: colId, previousPosition: -1 },
        },
      );
    instance.restoreColumn = (colId) =>
      updateColumnInfo(
        instance,
        colId,
        (column) =>
          column.isDeleted ? { ...column, isDeleted: false } : column,
        {
          id: v4(),
          type: "properties.restore",
          payload: { propertyId: colId },
        },
      );
    instance.deleteColumn = (colId) => {
      const actionId = v4();
      instance.options.onColumnInfoChange?.(
        (prev) => {
          const { [colId]: _, ...items } = prev.items;
          return { ids: prev.ids.filter((id) => id !== colId), items };
        },
        (previous) => ({
          id: actionId,
          type: "properties.delete",
          payload: {
            propertyId: colId,
            previousPosition: getPropertyPosition(previous, colId),
          },
        }),
      );
      // Update all rows
      instance.setTableData(
        (prev) =>
          prev.map((row) => {
            const { [colId]: _, ...properties } = row.properties;
            return { ...row, properties };
          }),
        (_previous, next): DataResourceAction => ({
          id: actionId,
          type: "data.cell.update",
          payload: {
            rowIds: next.map((row) => row.id),
            propertyId: colId,
          },
        }),
      );
    };
    instance.toggleColumnWrapped = (colId, updater) => {
      updateColumnInfo(
        instance,
        colId,
        (prev) => ({
          ...prev,
          wrapped: functionalUpdate(updater, prev.wrapped ?? false),
        }),
        {
          id: v4(),
          type: "properties.update",
          payload: { propertyId: colId, previous: {}, next: {} },
        },
      );
    };
    instance.setColumnType = <TPlugins extends CellPlugin[]>(
      colId: string,
      type: PluginType<TPlugins>,
    ) => {
      const source = instance.getColumnInfo(colId);
      const destPlugin = instance.atoms.cellPlugins.get()[type] as
        InferPlugin<TPlugins> | undefined;
      if (!destPlugin) {
        throw new Error(`[TableView] Plugin not found: ${type}`);
      }
      const config =
        destPlugin.transferConfig?.(source, instance.getCellValues()) ??
        destPlugin.default.config;
      const columnConfig =
        suggestIdConfig(type, instance.options.propertySources?.databaseName) ??
        config;
      const actionId = v4();
      const srcPlugin = instance.getColumnPlugin(colId);
      const changed = updateColumnInfo(
        instance,
        colId,
        (column, columns) =>
          type === "id" && hasIdColumn(columns)
            ? column
            : { ...column, type, config: columnConfig },
        {
          id: actionId,
          type: "properties.type.change",
          payload: {
            propertyId: colId,
            previousType: source.type,
            nextType: type,
          },
        },
      );
      if (!changed) return;
      // Update all cells
      const columns = Object.values(instance.atoms.columnsInfo.get()).map(
        (column) => (column.id === colId ? source : column),
      );
      const { propertySources } = instance.options;
      instance.setTableData(
        (prev) => {
          const projectRow = createRowProjector(
            [source],
            propertySources?.people,
            {
              columns,
              plugins: instance.atoms.cellPlugins.get(),
              sources: propertySources,
              rows: prev,
            },
          );
          return prev.map((row) => {
            const cell = (projectRow?.(row) ?? row).properties[colId];
            if (!cell) return row;
            return {
              ...row,
              properties: {
                ...row.properties,
                [colId]: {
                  ...cell,
                  value: destPlugin.fromValue(
                    srcPlugin.toValue(cell.value, row),
                    config,
                  ),
                },
              },
            };
          });
        },
        (_previous, next): DataResourceAction => ({
          id: actionId,
          type: "data.cell.update",
          payload: {
            rowIds: next.map((row) => row.id),
            propertyId: colId,
          },
        }),
      );
    };
    /** Column name */
    instance.checkIsUniqueColumnName = (name) => {
      return Object.values(instance.atoms.columnsInfo.get()).every(
        (info) => info.name !== name,
      );
    };
    instance.generateUniqueColumnName = (initial = "") => {
      return getUniqueName(
        initial,
        Object.values(instance.atoms.columnsInfo.get()).map(
          (info) => info.name,
        ),
      );
    };
  },
  assignColumnPrototype: (prototype, table) => {
    const instance = table as unknown as _TableInstance;

    prototype.getInfo = function (this: { id: string }) {
      return instance.getColumnInfo(this.id);
    };
    prototype.getPlugin = function (this: { id: string }) {
      return instance.getColumnPlugin(this.id);
    };
    /** Column width */
    prototype.getWidth = function (this: { id: string }) {
      return `calc(var(--col-${this.id}-size) * 1px)`;
    };
    prototype.handleResizeEnd = function (this: {
      id: string;
      getSize: () => number;
    }) {
      instance.setColumnInfo(this.id, { width: `${this.getSize()}px` });
    };
    /** Setter */
    prototype.updateConfig = function (
      this: { id: string },
      updater: Updater<unknown>,
    ) {
      if (instance.getTableGlobalState().locked) return;
      updateColumnInfo(
        instance,
        this.id,
        (v) => ({
          ...v,
          config: functionalUpdate(updater, v.config),
        }),
        {
          id: v4(),
          type: "properties.update",
          payload: { propertyId: this.id, previous: {}, next: {} },
        },
      );
    };
  },
  assignCellPrototype: (prototype, table) => {
    const instance = table as unknown as _TableInstance;

    prototype.getInfo = function (this: { column: { id: string } }) {
      return instance.getColumnInfo(this.column.id);
    };
    prototype.getPlugin = function (this: { column: { id: string } }) {
      return instance.getColumnPlugin(this.column.id);
    };
    prototype.getData = function <TPlugin extends CellPlugin>(this: {
      column: { id: string };
      row: { id: string; original: Row };
    }) {
      return instance.getCell<TPlugin>(this.column.id, this.row.id).value;
    };
    prototype.getTextValue = function (this: {
      column: { id: string };
      row: { id: string; original: Row };
    }) {
      const plugin = instance.getColumnPlugin(this.column.id);
      return plugin.toTextValue(
        instance.getCell(this.column.id, this.row.id).value,
        this.row.original,
      );
    };
    prototype.update = function <TPlugin extends CellPlugin>(
      this: {
        column: { id: string };
        row: { id: string; parentId?: string };
      },
      updater: Updater<InferData<TPlugin>>,
    ) {
      if (instance.getTableGlobalState().locked) return;
      instance.updateCell<TPlugin>(
        this.row.id,
        this.column.id,
        (previous) => ({
          ...previous,
          value: functionalUpdate(updater, previous.value),
        }),
        this.row.parentId,
      );
    };
  },
};
