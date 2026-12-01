import type { CellPlugin } from "@notion-kit/table-hook/plugins";

import type { TableViewState } from "@/features/menu";
import type { ColumnDefs, Row } from "@/lib/types";
import { insertAt } from "@/lib/utils";
import type { PartialTableViewState } from "@/table-contexts/types";
import { createInitialTable } from "@/table-contexts/utils";

import type {
  DatabaseState,
  DatabaseView,
  DatabaseViewMeta,
  DataSource,
  ViewPropertyLayout,
} from "./types";

type Property = ColumnDefs[number];

function orderById<T extends { id: string }>(
  items: readonly T[],
  ids?: readonly string[],
): T[] {
  if (!ids) return [...items];
  const itemsById = new Map(items.map((item) => [item.id, item]));
  const ordered = ids.flatMap((id) => itemsById.get(id) ?? []);
  const orderedIds = new Set(ids);
  return [...ordered, ...items.filter(({ id }) => !orderedIds.has(id))];
}

/** Keeps the previous order of existing items and appends new ones. */
function mergeById<T extends { id: string }>(
  previous: readonly T[],
  next: readonly T[],
): T[] {
  const nextById = new Map(next.map((item) => [item.id, item]));
  const previousIds = new Set(previous.map(({ id }) => id));
  return [
    ...previous.flatMap(({ id }) => nextById.get(id) ?? []),
    ...next.filter(({ id }) => !previousIds.has(id)),
  ];
}

function pickLayout(property?: Property): ViewPropertyLayout {
  const layout: ViewPropertyLayout = {};
  if (property?.width !== undefined) layout.width = property.width;
  if (property?.hidden !== undefined) layout.hidden = property.hidden;
  if (property?.wrapped !== undefined) layout.wrapped = property.wrapped;
  return layout;
}

function omitLayout<T extends Property>(property: T) {
  const { width: _w, hidden: _h, wrapped: _wr, ...schema } = property;
  return schema;
}

function updateView(
  state: DatabaseState,
  viewId: string,
  update: (view: DatabaseView) => DatabaseView,
) {
  return state.views.map((view) => (view.id === viewId ? update(view) : view));
}

export function findView(state: DatabaseState, viewId: string) {
  const view = state.views.find(({ id }) => id === viewId);
  if (!view) throw new Error(`[TableView] View "${viewId}" does not exist`);
  return view;
}

export function findDataSource<TPlugins extends CellPlugin[]>(
  state: DatabaseState<TPlugins>,
  dataSourceId: string,
) {
  const dataSource = state.dataSources.find(({ id }) => id === dataSourceId);
  if (!dataSource) {
    throw new Error(`[TableView] Data source "${dataSourceId}" does not exist`);
  }
  return dataSource;
}

/** Merges a data source with the property layout and row order of a view. */
export function getViewTable<TPlugins extends CellPlugin[]>(
  view: DatabaseView,
  dataSource: DataSource<TPlugins>,
) {
  const properties = orderById(dataSource.properties, view.propertyOrder).map(
    (property) => ({ ...property, ...view.properties?.[property.id] }),
  ) as ColumnDefs<TPlugins>;
  const data = orderById(dataSource.data, view.rowOrder);
  return { properties, data };
}

/** Splits view properties into the view layout and the data source schema. */
export function setViewProperties<TPlugins extends CellPlugin[]>(
  state: DatabaseState<TPlugins>,
  viewId: string,
  next: ColumnDefs<TPlugins>,
): DatabaseState<TPlugins> {
  const { dataSourceId } = findView(state, viewId);
  const properties = Object.fromEntries(
    next.flatMap((property) => {
      const layout = pickLayout(property);
      return Object.keys(layout).length > 0 ? [[property.id, layout]] : [];
    }),
  );
  return {
    views: updateView(state, viewId, (view) => ({
      ...view,
      propertyOrder: next.map(({ id }) => id),
      properties,
    })),
    dataSources: state.dataSources.map((dataSource) => {
      if (dataSource.id !== dataSourceId) return dataSource;
      const previousById = new Map(
        dataSource.properties.map((property) => [property.id, property]),
      );
      const schema = next.map((property) => ({
        ...omitLayout(property),
        ...pickLayout(previousById.get(property.id)),
      })) as ColumnDefs<TPlugins>;
      return {
        ...dataSource,
        properties: mergeById(dataSource.properties, schema),
      };
    }),
  };
}

/** Stores row order in the view and row values in the data source. */
export function setViewData<TPlugins extends CellPlugin[]>(
  state: DatabaseState<TPlugins>,
  viewId: string,
  next: Row<TPlugins>[],
): DatabaseState<TPlugins> {
  const { dataSourceId } = findView(state, viewId);
  return {
    views: updateView(state, viewId, (view) => ({
      ...view,
      rowOrder: next.map(({ id }) => id),
    })),
    dataSources: state.dataSources.map((dataSource) =>
      dataSource.id === dataSourceId
        ? { ...dataSource, data: mergeById(dataSource.data, next) }
        : dataSource,
    ),
  };
}

export function setViewState<TPlugins extends CellPlugin[]>(
  state: DatabaseState<TPlugins>,
  viewId: string,
  next: TableViewState,
): DatabaseState<TPlugins> {
  return {
    ...state,
    views: updateView(state, viewId, (view) => ({ ...view, view: next })),
  };
}

export function insertView<TPlugins extends CellPlugin[]>(
  state: DatabaseState<TPlugins>,
  view: DatabaseView,
  index = state.views.length,
): DatabaseState<TPlugins> {
  return {
    ...state,
    views: insertAt(state.views, view, index),
  };
}

export function setViewMeta<TPlugins extends CellPlugin[]>(
  state: DatabaseState<TPlugins>,
  viewId: string,
  meta: DatabaseViewMeta,
): DatabaseState<TPlugins> {
  return {
    ...state,
    views: updateView(state, viewId, (view) => ({ ...view, ...meta })),
  };
}

export function deleteView<TPlugins extends CellPlugin[]>(
  state: DatabaseState<TPlugins>,
  viewId: string,
): DatabaseState<TPlugins> {
  if (state.views.length <= 1) return state;
  return { ...state, views: state.views.filter(({ id }) => id !== viewId) };
}

export function moveViews<TPlugins extends CellPlugin[]>(
  state: DatabaseState<TPlugins>,
  viewIds: string[],
): DatabaseState<TPlugins> {
  return { ...state, views: orderById(state.views, viewIds) };
}

/** Keeps view display settings and drops settings bound to old properties. */
function resetViewQuery(view?: PartialTableViewState): PartialTableViewState {
  const next: PartialTableViewState = {};
  if (view?.layout) next.layout = view.layout;
  if (view?.rowView) next.rowView = view.rowView;
  if (view?.locked !== undefined) next.locked = view.locked;
  if (view?.dateView?.range) next.dateView = { range: view.dateView.range };
  return next;
}

export function changeViewSource<TPlugins extends CellPlugin[]>(
  state: DatabaseState<TPlugins>,
  viewId: string,
  dataSourceId: string,
): DatabaseState<TPlugins> {
  findDataSource(state, dataSourceId);
  return {
    ...state,
    views: updateView(state, viewId, ({ id, name, view }) => ({
      id,
      name,
      dataSourceId,
      view: resetViewQuery(view),
    })),
  };
}

export function insertDataSource<TPlugins extends CellPlugin[]>(
  state: DatabaseState<TPlugins>,
  dataSourceId: string,
  name: string,
): DatabaseState<TPlugins> {
  const { properties, data } = createInitialTable();
  return {
    ...state,
    dataSources: [
      ...state.dataSources,
      {
        id: dataSourceId,
        name,
        properties: properties as ColumnDefs<TPlugins>,
        data: data as Row<TPlugins>[],
      },
    ],
  };
}
