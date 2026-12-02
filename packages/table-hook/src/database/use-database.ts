import { useCallback, useMemo, useState } from "react";
import { v4 } from "uuid";

import type { CellPlugin } from "@notion-kit/table-hook/plugins";
import {
  getSortableItemsAfterDrag,
  type SortableRootProps,
} from "@notion-kit/ui/primitives";

import { createTableViewState, type TableViewState } from "@/features/menu";
import type { ColumnDefs, Row } from "@/lib/types";
import type {
  DataResourceAction,
  PropertiesResourceAction,
  ResourceChange,
  ViewResourceAction,
} from "@/table-contexts/actions";
import { useResourceState } from "@/table-contexts/use-resource-state";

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
  deleteView as deleteDatabaseView,
  findDataSource,
  findView,
  getViewTable,
  insertDataSource,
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
  const isControlled = props.database !== undefined;
  const [database, setDatabase] = useResourceState<
    DatabaseState<TPlugins>,
    DatabaseAction
  >({
    name: "database",
    controlled: isControlled,
    value: props.database ?? props.defaultDatabase,
    defaultValue: props.database ?? props.defaultDatabase,
    onChange: props.onDatabaseChange,
  });
  const [firstView] = database.views;
  if (!firstView) {
    throw new Error("[TableView] A database requires at least one view");
  }

  const { activeViewId: controlledActiveViewId, onActiveViewChange } = props;
  const [uncontrolledActiveViewId, setUncontrolledActiveViewId] = useState(
    props.defaultActiveViewId,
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
    [controlledActiveViewId, onActiveViewChange],
  );

  const createView = useCallback(
    (dataSourceId: string) => {
      const viewId = v4();
      setDatabase(
        (prev) => insertView(prev, createTableView(viewId, dataSourceId)),
        (_, next) => ({
          id: v4(),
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
    [setActiveView, setDatabase],
  );

  const duplicateView = useCallback(
    (sourceViewId: string) => {
      const viewId = v4();
      setDatabase(
        (prev) =>
          insertView(
            prev,
            { ...findView(prev, sourceViewId), id: viewId },
            getViewPosition(prev, sourceViewId) + 1,
          ),
        (_, next) => ({
          id: v4(),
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
    [setActiveView, setDatabase],
  );

  const updateView = useCallback(
    (viewId: string, meta: DatabaseViewMeta) =>
      setDatabase(
        (prev) => setViewMeta(prev, viewId, meta),
        (prev) => {
          const view = findView(prev, viewId);
          const previous: DatabaseViewMeta = {
            ...(Object.hasOwn(meta, "name") && { name: view.name }),
            ...(Object.hasOwn(meta, "icon") && { icon: view.icon }),
            ...(Object.hasOwn(meta, "description") && {
              description: view.description,
            }),
          };
          return {
            id: v4(),
            type: "database.view.update",
            payload: { viewId, previous, next: meta },
          };
        },
      ),
    [setDatabase],
  );

  const deleteView = useCallback(
    (viewId: string) => {
      const position = getViewPosition(database, viewId);
      setDatabase(
        (prev) => deleteDatabaseView(prev, viewId),
        (prev) => ({
          id: v4(),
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
    [activeView.id, database, setActiveView, setDatabase],
  );

  const handleViewDragEnd = useCallback(
    (e: DragEndEvent) => {
      const viewId = e.operation.source?.id;
      if (e.canceled || viewId == null) return;
      setDatabase(
        (prev) =>
          moveViews(
            prev,
            getSortableItemsAfterDrag(
              prev.views.map(({ id }) => id),
              e,
            ),
          ),
        (prev, next) => ({
          id: v4(),
          type: "database.view.move",
          payload: {
            viewId: String(viewId),
            previousPosition: getViewPosition(prev, String(viewId)),
            nextPosition: getViewPosition(next, String(viewId)),
          },
        }),
      );
    },
    [setDatabase],
  );

  const changeViewSource = useCallback(
    (viewId: string, dataSourceId: string) =>
      setDatabase(
        (prev) =>
          findView(prev, viewId).dataSourceId === dataSourceId
            ? prev
            : changeDatabaseViewSource(prev, viewId, dataSourceId),
        (prev) => ({
          id: v4(),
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
      const dataSourceId = v4();
      const viewId = linkedViewId ?? v4();
      setDatabase(
        (prev) => {
          const next = insertDataSource(prev, dataSourceId, "New data source");
          return linkedViewId
            ? changeDatabaseViewSource(next, linkedViewId, dataSourceId)
            : insertView(next, createTableView(viewId, dataSourceId));
        },
        (_, next) => ({
          id: v4(),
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
    [setActiveView, setDatabase],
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
        (prev) => setViewProperties(prev, viewId, next),
        tableAction(action),
      ),
    [setDatabase, tableAction, viewId],
  );
  const onDataChange = useCallback(
    ({ next, action }: ResourceChange<Row<TPlugins>[], DataResourceAction>) =>
      setDatabase(
        (prev) => setViewData(prev, viewId, next),
        tableAction(action),
      ),
    [setDatabase, tableAction, viewId],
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
