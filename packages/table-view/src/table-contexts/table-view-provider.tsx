import { createContext, lazy, Suspense, use, useMemo } from "react";

import {
  arrayToEntity,
  useTableView,
  type TablePropertySources,
  type TableProps,
} from "@notion-kit/table-hook";
import type { CellPlugin } from "@notion-kit/table-hook/plugins";
import { TooltipProvider } from "@notion-kit/ui/primitives";

import { BoardViewContent } from "@/board-view";
import { CalendarViewContent } from "@/calendar-view";
import { Table } from "@/common";
import { DateViewNavigationProvider } from "@/date-view/date-view-navigation-provider";
import { EditLogProvider } from "@/edit-log/edit-log-provider";
import type { EditLogProps } from "@/edit-log/types";
import { ListViewContent } from "@/list-view";
import {
  createPluginRegistry,
  DEFAULT_PLUGINS,
  type DefaultPlugins,
  type TablePluginPair,
  type TablePluginRegistry,
} from "@/plugins";
import { RowView } from "@/row-view";
import { TimelineViewContent } from "@/timeline-view";
import { ViewControls } from "@/tools";

import { defaultColumn } from "./default-column";
import { MenuCoordinatorProvider } from "./menu-coordinator-provider";
import { TableViewContent } from "./table-view-content";

// Keep MapLibre out of the initial bundle for non-map layouts.
const MapViewContent = lazy(() =>
  import("@/map-view").then((module) => ({ default: module.MapViewContent })),
);

interface TableViewCtx<TPlugins extends CellPlugin[] = CellPlugin[]> {
  table: ReturnType<typeof useTableView<TPlugins>>["table"];
  plugins: TablePluginRegistry<TPlugins>;
  propertySources?: TablePropertySources;
}

const TableViewContext = createContext<TableViewCtx | null>(null);

export function useTableViewCtx(): TableViewCtx {
  const ctx = use(TableViewContext);
  if (!ctx)
    throw new Error("`useTableViewCtx` must be used within `TableView`");
  return ctx;
}

export function TableViewWrapper<
  TPlugins extends CellPlugin[] = DefaultPlugins,
>({
  plugins = DEFAULT_PLUGINS as unknown as TablePluginPair<TPlugins>,
  children,
  fetchTableEditLogs,
  fetchRowEditLogs,
  ...props
}: Omit<TableProps<TPlugins>, "plugins"> &
  EditLogProps & {
    plugins?: TablePluginPair<TPlugins>;
  }) {
  const registry = useMemo(() => createPluginRegistry(plugins), [plugins]);
  const pluginEntity = useMemo(
    () => arrayToEntity(registry.data),
    [registry.data],
  );
  const tableOptions = {
    plugins: pluginEntity,
    defaultColumn: defaultColumn as TableProps<TPlugins>["defaultColumn"],
    ...props,
  } as Parameters<typeof useTableView<TPlugins>>[0];
  const { table } = useTableView<TPlugins>(tableOptions);
  const contextValue = useMemo(
    () => ({
      table,
      plugins: registry,
      propertySources: props.propertySources,
    }),
    [table, registry, props.propertySources],
  );

  return (
    <TableViewContext value={contextValue}>
      <DateViewNavigationProvider>
        <TooltipProvider>
          <EditLogProvider
            fetchTableEditLogs={fetchTableEditLogs}
            fetchRowEditLogs={fetchRowEditLogs}
          >
            {children}
          </EditLogProvider>
        </TooltipProvider>
      </DateViewNavigationProvider>
    </TableViewContext>
  );
}

export function TableView<TPlugins extends CellPlugin[] = DefaultPlugins>({
  children,
  ...props
}: Omit<TableProps<TPlugins>, "plugins"> &
  EditLogProps & {
    plugins?: TablePluginPair<TPlugins>;
  }) {
  return (
    <TableViewWrapper {...props}>
      <MenuCoordinatorProvider>
        <Table.Root className="flex flex-col gap-4">
          <Table.Content
            data-slot="table-view-toolbar-container"
            className="sticky top-0 z-(--z-row) w-full min-w-0 overflow-x-clip bg-bacPri pb-2"
          >
            <ViewControls />
          </Table.Content>
          <Content />
          {children}
        </Table.Root>
        <RowView />
      </MenuCoordinatorProvider>
    </TableViewWrapper>
  );
}

function Content() {
  const { table } = useTableViewCtx();

  return (
    <table.Subscribe
      selector={(state) => {
        const globalFilter: unknown = state.globalFilter;
        return {
          layout: state.tableGlobal.layout,
          globalFilter,
          filters: state.tableGlobal.filters,
        };
      }}
    >
      {({ layout }) => {
        switch (layout) {
          case "list":
            return <ListViewContent />;
          case "board":
            return (
              <ScrollableContent>
                <BoardViewContent />
              </ScrollableContent>
            );
          case "calendar":
            return <CalendarViewContent />;
          case "map":
            return (
              <Suspense fallback={<Table.Content aria-busy="true" />}>
                <MapViewContent />
              </Suspense>
            );
          case "timeline":
            return (
              <ScrollableContent>
                <TimelineViewContent />
              </ScrollableContent>
            );
          default:
            return (
              <ScrollableContent>
                <TableViewContent />
              </ScrollableContent>
            );
        }
      }}
    </table.Subscribe>
  );
}

function ScrollableContent({ children }: React.PropsWithChildren) {
  return (
    <div
      data-slot="table-view-scroll-container"
      className="w-full min-w-0 overflow-x-auto"
    >
      {children}
    </div>
  );
}
