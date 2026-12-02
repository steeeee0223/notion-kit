import type { CellPlugin } from "@notion-kit/table-hook/plugins";

import { createTableViewState, type TableViewState } from "@/features/menu";
import type { ColumnDefs, Row } from "@/lib/types";
import { insertAt } from "@/lib/utils";
import { createInitialTable } from "@/table-contexts/utils";

import type {
  DatabaseState,
  DatabaseView,
  DatabaseViewMeta,
  DataSource,
} from "./types";

type Property = ColumnDefs[number];

function orderById<T extends { id: string }>(
  items: readonly T[],
  ids?: readonly string[],
): T[] {
  if (!ids?.length) return [...items];
  const itemsById = new Map(items.map((item) => [item.id, item]));
  const ordered = ids.flatMap((id) => itemsById.get(id) ?? []);
  const orderedIds = new Set(ids);
  return [...ordered, ...items.filter(({ id }) => !orderedIds.has(id))];
}

function mergeInPreviousOrder<T extends { id: string }>(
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

function pickLayout({ width, hidden, wrapped }: Partial<Property> = {}) {
  return {
    ...(width !== undefined && { width }),
    ...(hidden !== undefined && { hidden }),
    ...(wrapped !== undefined && { wrapped }),
  };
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

export function getViewTable<TPlugins extends CellPlugin[]>(
  view: DatabaseView,
  dataSource: DataSource<TPlugins>,
) {
  const layouts = new Map(
    view.propertyLayout?.map((layout) => [layout.id, layout]),
  );
  const properties = orderById(dataSource.properties, [...layouts.keys()]).map(
    (property) => ({ ...property, ...layouts.get(property.id) }),
  );
  const data = orderById(dataSource.data, view.rowOrder);
  return { properties, data };
}

export function setViewProperties<TPlugins extends CellPlugin[]>(
  state: DatabaseState<TPlugins>,
  viewId: string,
  next: ColumnDefs<TPlugins>,
): DatabaseState<TPlugins> {
  const { dataSourceId } = findView(state, viewId);
  return {
    views: updateView(state, viewId, (view) => ({
      ...view,
      propertyLayout: next.map((property) => ({
        id: property.id,
        ...pickLayout(property),
      })),
    })),
    dataSources: state.dataSources.map((dataSource) => {
      if (dataSource.id !== dataSourceId) return dataSource;
      const previousById = new Map(
        dataSource.properties.map((property) => [property.id, property]),
      );
      const schema = next.map(
        ({ width: _w, hidden: _h, wrapped: _wr, ...property }) => ({
          ...property,
          ...pickLayout(previousById.get(property.id)),
        }),
      );
      return {
        ...dataSource,
        properties: mergeInPreviousOrder(dataSource.properties, schema),
      };
    }),
  };
}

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
        ? { ...dataSource, data: mergeInPreviousOrder(dataSource.data, next) }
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
    views: updateView(state, viewId, (view) => ({
      ...view,
      ...meta,
      name: Object.hasOwn(meta, "name") ? (meta.name ?? "") : view.name,
    })),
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

export function changeViewSource<TPlugins extends CellPlugin[]>(
  state: DatabaseState<TPlugins>,
  viewId: string,
  dataSourceId: string,
): DatabaseState<TPlugins> {
  findDataSource(state, dataSourceId);
  return {
    ...state,
    views: updateView(state, viewId, ({ id, name, view }) => {
      const defaults = createTableViewState(view.layout);
      return {
        id,
        name,
        dataSourceId,
        view: {
          ...defaults,
          rowView: view.rowView,
          locked: view.locked ?? defaults.locked,
          dateView: {
            datePropertyId: null,
            range: view.dateView?.range ?? defaults.dateView.range,
          },
        },
      };
    }),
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
