import { useCallback, useMemo, useState } from "react";
import { atom, createStore, useAtom } from "jotai";
import { v4 } from "uuid";

import type { CellPlugin } from "@notion-kit/table-hook/plugins";
import {
  getSortableItemsAfterDrag,
  type SortableRootProps,
} from "@notion-kit/ui/primitives";

import { createTableViewState, type TableViewState } from "@/features/menu";
import type { ColumnDefs, Row } from "@/lib/types";
import { getInitialCell } from "@/lib/utils";
import type {
  DataResourceAction,
  PropertiesResourceAction,
  ResourceChange,
  ViewResourceAction,
} from "@/table-contexts/actions";

import { syncTwoWayRelations } from "./two-way-relations";
import type {
  DatabaseAction,
  DatabaseProps,
  DatabaseState,
  DatabaseTableAction,
  DatabaseView,
  DatabaseViewMeta,
} from "./types";
import {
  changeViewSource as changeDatabaseViewSource,
  createInitialDataSource,
  deleteView as deleteDatabaseView,
  findDataSource,
  findView,
  getViewTable,
  insertView,
  moveViews,
  setViewData,
  setViewMeta,
  setViewProperties,
  setViewState,
} from "./utils";

type DragEndEvent = Parameters<NonNullable<SortableRootProps["onDragEnd"]>>[0];

function getViewPosition(state: DatabaseState, viewId: string) {
  return state.views.findIndex(({ id }) => id === viewId);
}

function createTableView(id: string, dataSourceId: string): DatabaseView {
  return { id, dataSourceId, name: "", view: createTableViewState() };
}

export function useDatabase<TPlugins extends CellPlugin[] = CellPlugin[]>(
  props: DatabaseProps<TPlugins>,
) {
  const { database, onDatabaseChange } = props;
  const canEdit = onDatabaseChange !== undefined;
  const [{ store, activeViewIdAtom }] = useState(() => ({
    store: createStore(),
    activeViewIdAtom: atom(props.defaultActiveViewId),
  }));
  const setDatabase = useCallback(
    (
      update: (previous: DatabaseState<TPlugins>) => DatabaseState<TPlugins>,
      action:
        | DatabaseAction
        | ((
            id: string,
            previous: DatabaseState<TPlugins>,
            next: DatabaseState<TPlugins>,
          ) => DatabaseAction),
    ) => {
      if (!onDatabaseChange) return;
      const id = typeof action === "function" ? v4() : action.id;
      onDatabaseChange((previous) => {
        const next = update(previous);
        if (next === previous) return;
        return {
          next,
          action:
            typeof action === "function" ? action(id, previous, next) : action,
        };
      });
    },
    [onDatabaseChange],
  );
  const [firstView] = database.views;
  if (!firstView) {
    throw new Error("[TableView] A database requires at least one view");
  }

  const { activeViewId: controlledActiveViewId, onActiveViewChange } = props;
  const [uncontrolledActiveViewId, setUncontrolledActiveViewId] = useAtom(
    activeViewIdAtom,
    { store },
  );
  const requestedViewId = controlledActiveViewId ?? uncontrolledActiveViewId;
  const activeView =
    database.views.find(({ id }) => id === requestedViewId) ?? firstView;
  const activeDataSource = findDataSource(database, activeView.dataSourceId);

  const setActiveView = useCallback(
    (viewId: string) => {
      if (controlledActiveViewId === undefined) {
        setUncontrolledActiveViewId(viewId);
      }
      onActiveViewChange?.(viewId);
    },
    [controlledActiveViewId, onActiveViewChange, setUncontrolledActiveViewId],
  );

  const createView = useCallback(
    (dataSourceId: string) => {
      if (!canEdit) return;
      const viewId = v4();
      setDatabase(
        (prev) => insertView(prev, createTableView(viewId, dataSourceId)),
        (id, _, next) => ({
          id,
          type: "database.view.create",
          payload: {
            viewId,
            dataSourceId,
            nextPosition: getViewPosition(next, viewId),
          },
        }),
      );
      setActiveView(viewId);
    },
    [canEdit, setActiveView, setDatabase],
  );

  const duplicateView = useCallback(
    (sourceViewId: string) => {
      if (!canEdit) return;
      const viewId = v4();
      setDatabase(
        (prev) =>
          insertView(
            prev,
            { ...findView(prev, sourceViewId), id: viewId },
            getViewPosition(prev, sourceViewId) + 1,
          ),
        (id, _, next) => ({
          id,
          type: "database.view.duplicate",
          payload: {
            sourceViewId,
            viewId,
            nextPosition: getViewPosition(next, viewId),
          },
        }),
      );
      setActiveView(viewId);
    },
    [canEdit, setActiveView, setDatabase],
  );

  const updateView = useCallback(
    (viewId: string, meta: DatabaseViewMeta) =>
      setDatabase(
        (prev) => setViewMeta(prev, viewId, meta),
        (id, prev) => {
          const view = findView(prev, viewId);
          const previous: DatabaseViewMeta = {
            ...(Object.hasOwn(meta, "name") && { name: view.name }),
            ...(Object.hasOwn(meta, "icon") && { icon: view.icon }),
            ...(Object.hasOwn(meta, "description") && {
              description: view.description,
            }),
          };
          return {
            id,
            type: "database.view.update",
            payload: { viewId, previous, next: meta },
          };
        },
      ),
    [setDatabase],
  );

  const deleteView = useCallback(
    (viewId: string) => {
      if (!canEdit) return;
      const position = getViewPosition(database, viewId);
      setDatabase(
        (prev) => deleteDatabaseView(prev, viewId),
        (id, prev) => ({
          id,
          type: "database.view.delete",
          payload: { viewId, previousPosition: getViewPosition(prev, viewId) },
        }),
      );
      if (viewId === activeView.id && database.views.length > 1) {
        const fallback =
          database.views[position + 1] ?? database.views[position - 1];
        if (fallback) setActiveView(fallback.id);
      }
    },
    [activeView.id, canEdit, database, setActiveView, setDatabase],
  );

  const handleViewDragEnd = useCallback(
    (e: DragEndEvent) => {
      const viewId = e.operation.source?.id;
      if (!canEdit || e.canceled || viewId == null) return;
      const order = getSortableItemsAfterDrag(
        database.views.map(({ id }) => id),
        e,
      );
      setDatabase(
        (prev) => moveViews(prev, order),
        (id, prev, next) => ({
          id,
          type: "database.view.move",
          payload: {
            viewId: String(viewId),
            previousPosition: getViewPosition(prev, String(viewId)),
            nextPosition: getViewPosition(next, String(viewId)),
          },
        }),
      );
    },
    [canEdit, database.views, setDatabase],
  );

  const changeViewSource = useCallback(
    (viewId: string, dataSourceId: string) =>
      setDatabase(
        (prev) =>
          findView(prev, viewId).dataSourceId === dataSourceId
            ? prev
            : changeDatabaseViewSource(prev, viewId, dataSourceId),
        (id, prev) => ({
          id,
          type: "database.view.source.change",
          payload: {
            viewId,
            previousDataSourceId: findView(prev, viewId).dataSourceId,
            nextDataSourceId: dataSourceId,
          },
        }),
      ),
    [setDatabase],
  );

  /** Links `linkedViewId` to the new source, or adds a table view for it. */
  const createDataSource = useCallback(
    (linkedViewId?: string) => {
      if (!canEdit) return;
      const dataSourceId = v4();
      const viewId = linkedViewId ?? v4();
      const dataSource = createInitialDataSource<TPlugins>(
        dataSourceId,
        "New data source",
      );
      setDatabase(
        (prev) => {
          const next = {
            ...prev,
            dataSources: [...prev.dataSources, dataSource],
          };
          return linkedViewId
            ? changeDatabaseViewSource(next, linkedViewId, dataSourceId)
            : insertView(next, createTableView(viewId, dataSourceId));
        },
        (id, _, next) => ({
          id,
          type: "database.source.create",
          payload: {
            dataSourceId,
            viewId,
            nextPosition: getViewPosition(next, viewId),
          },
        }),
      );
      if (!linkedViewId) setActiveView(viewId);
    },
    [canEdit, setActiveView, setDatabase],
  );

  const createDataSourceRow = useCallback(
    (
      dataSourceId: string,
      title: string,
      plugins: readonly CellPlugin[],
      actor?: Row["createdBy"],
    ) => {
      if (!canEdit) return;
      const source = database.dataSources.find(({ id }) => id === dataSourceId);
      const titleProperty = source?.properties.find(
        ({ type, isDeleted }) => type === "title" && !isDeleted,
      );
      if (!source || !titleProperty) return;

      const rowId = v4();
      const now = Date.now();
      const properties = Object.fromEntries(
        source.properties.flatMap(({ id, type, config }) => {
          const plugin = plugins.find((plugin) => plugin.id === type);
          if (!plugin || type === "id") return [];
          const cell = getInitialCell(
            plugin,
            config ?? plugin.default.config,
            actor,
          );
          if (id === titleProperty.id) cell.value = title;
          return [[id, cell]];
        }),
      );
      const row: Row = {
        id: rowId,
        createdAt: now,
        lastEditedAt: now,
        createdBy: actor,
        lastEditedBy: actor,
        properties,
      };
      setDatabase(
        (prev) => ({
          ...prev,
          dataSources: prev.dataSources.map((source) =>
            source.id === dataSourceId
              ? { ...source, data: [...source.data, row as Row<TPlugins>] }
              : source,
          ),
        }),
        (id, _, next) => ({
          id,
          type: "database.source.row.create",
          payload: {
            dataSourceId,
            rowId,
            nextPosition: findDataSource(next, dataSourceId).data.length - 1,
          },
        }),
      );
      return { id: rowId, name: title };
    },
    [canEdit, database.dataSources, setDatabase],
  );

  const viewId = activeView.id;
  const dataSourceId = activeDataSource.id;
  const tableAction = useCallback(
    (action: DatabaseTableAction): DatabaseAction => ({
      id: action.id,
      type: "database.table.change",
      payload: { viewId, dataSourceId, action },
    }),
    [dataSourceId, viewId],
  );
  const onPropertiesChange = useCallback(
    ({
      next,
      action,
    }: ResourceChange<ColumnDefs<TPlugins>, PropertiesResourceAction>) =>
      setDatabase(
        (prev) =>
          syncTwoWayRelations(
            prev,
            setViewProperties(prev, viewId, next),
            dataSourceId,
          ),
        tableAction(action),
      ),
    [dataSourceId, setDatabase, tableAction, viewId],
  );
  const onDataChange = useCallback(
    ({ next, action }: ResourceChange<Row<TPlugins>[], DataResourceAction>) =>
      setDatabase(
        (prev) =>
          syncTwoWayRelations(
            prev,
            setViewData(prev, viewId, next),
            dataSourceId,
          ),
        tableAction(action),
      ),
    [dataSourceId, setDatabase, tableAction, viewId],
  );
  const onViewChange = useCallback(
    ({ next, action }: ResourceChange<TableViewState, ViewResourceAction>) =>
      setDatabase(
        (prev) => setViewState(prev, viewId, next),
        tableAction(action),
      ),
    [setDatabase, tableAction, viewId],
  );
  const { properties, data } = useMemo(
    () => getViewTable(activeView, activeDataSource),
    [activeDataSource, activeView],
  );

  return {
    database,
    canEdit,
    activeView,
    activeDataSource,
    setActiveView,
    createView,
    duplicateView,
    updateView,
    deleteView,
    handleViewDragEnd,
    changeViewSource,
    createDataSource,
    createDataSourceRow,
    table: {
      properties,
      data,
      view: activeView.view,
      onPropertiesChange,
      onDataChange,
      onViewChange,
    },
  };
}
