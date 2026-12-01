import { useState, type ComponentProps, type ReactNode } from "react";

import { Icon } from "@notion-kit/icons";
import {
  countFilterRules,
  LAYOUT_OPTIONS,
  TableViewMenuPage,
} from "@notion-kit/table-hook";
import {
  DropdownMenu,
  DropdownMenuFilter,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  MenuItemSelect,
} from "@notion-kit/ui/primitives";

import { LayoutIcon, MenuHeader } from "@/common";
import { useDatabaseCtx } from "@/database/database-context";
import { ViewMeta } from "@/database/view-meta";
import { useEditLog } from "@/edit-log/edit-log-provider";
import {
  FILTER_MENU_TOOLBAR_TRIGGER_ID,
  useMenuCoordinator,
  useTableViewCtx,
} from "@/table-contexts";

import { DeletedPropsMenu } from "./deleted-props-menu";
import { EditGroupMenu } from "./edit-group-menu";
import { EditPropMenu } from "./edit-prop-menu";
import { LayoutMenu } from "./layout-menu";
import { PropsMenu } from "./props-menu";
import { SelectGroupMenu } from "./select-group-menu";
import { SortMenu } from "./sort-menu";
import { SourceMenu } from "./source-menu";
import { TypesMenu } from "./types-menu";

interface TableViewMenuProps {
  getReturnFocus?: () => HTMLElement | null;
  query: string;
}

type TableViewMenuRootProps = Omit<
  ComponentProps<typeof DropdownMenu>,
  "children" | "open" | "onOpenChange"
> & {
  children: (query: string) => ReactNode;
};

export function TableViewMenuRoot(props: TableViewMenuRootProps) {
  const { table } = useTableViewCtx();
  return (
    <table.Subscribe selector={(state) => state.menu}>
      {() => <TableViewMenuRootContent {...props} />}
    </table.Subscribe>
  );
}

function TableViewMenuRootContent({
  children,
  ...props
}: TableViewMenuRootProps) {
  const { table } = useTableViewCtx();
  const menu = table.getTableMenuState();
  const [search, setSearch] = useState({
    page: menu.page,
    id: menu.id,
    query: "",
  });
  let query = search.query;
  if (search.page !== menu.page || search.id !== menu.id) {
    query = "";
    setSearch({ page: menu.page, id: menu.id, query });
  }
  const searchable =
    menu.page === TableViewMenuPage.Props ||
    menu.page === TableViewMenuPage.CreateProp ||
    menu.page === TableViewMenuPage.ChangePropType ||
    menu.page === TableViewMenuPage.SelectGroupBy ||
    menu.page === TableViewMenuPage.Source;
  const needsQuery =
    menu.page === TableViewMenuPage.Props ||
    menu.page === TableViewMenuPage.CreateProp ||
    menu.page === TableViewMenuPage.Source;
  const manualFilter =
    menu.page === TableViewMenuPage.Props ||
    menu.page === TableViewMenuPage.Source;
  const root = (
    <DropdownMenu
      {...props}
      open={menu.open}
      onOpenChange={(open) => {
        if (!open) setSearch({ page: menu.page, id: menu.id, query: "" });
        table.setTableMenuState({ open, page: open ? menu.page : null });
      }}
    >
      {children(query)}
    </DropdownMenu>
  );
  return searchable ? (
    <DropdownMenuFilter
      key={`${menu.page}:${menu.id ?? ""}`}
      value={needsQuery ? query : undefined}
      onValueChange={
        needsQuery
          ? (query) => setSearch({ page: menu.page, id: menu.id, query })
          : undefined
      }
      filter={manualFilter ? null : undefined}
    >
      {root}
    </DropdownMenuFilter>
  ) : (
    root
  );
}

export function TableViewMenu(props: TableViewMenuProps) {
  const { table } = useTableViewCtx();

  return (
    <table.Subscribe
      selector={(state) => ({
        menu: state.menu,
        sorting: state.sorting,
        tableGlobal: state.tableGlobal,
        grouping: state.grouping,
        groupingState: state.groupingState,
        columnsInfo: state.columnsInfo,
      })}
    >
      {() => <TableViewMenuContent {...props} />}
    </table.Subscribe>
  );
}

function TableViewMenuContent({ query, ...props }: TableViewMenuProps) {
  const { table } = useTableViewCtx();
  const menu = table.getTableMenuState();

  switch (menu.page) {
    case TableViewMenuPage.Layout:
      return <LayoutMenu />;
    case TableViewMenuPage.Sort:
      return (
        <>
          <MenuHeader
            id="sort"
            title="Sort"
            onBack={() => table.setTableMenuState({ open: true, page: null })}
          />
          <SortMenu />
        </>
      );
    case TableViewMenuPage.Props:
      return <PropsMenu query={query} />;
    case TableViewMenuPage.EditProp:
      if (!menu.id) return null as never;
      return <EditPropMenu propId={menu.id} />;
    case TableViewMenuPage.CreateProp:
    case TableViewMenuPage.ChangePropType:
      return (
        <TypesMenu
          {...(menu.id ? { propId: menu.id } : { query })}
          menu={menu.page}
          back
          closeOnClick={false}
          at={
            menu.data?.at as { id: string; side: "left" | "right" } | undefined
          }
        />
      );
    case TableViewMenuPage.DeletedProps:
      return <DeletedPropsMenu />;
    case TableViewMenuPage.SelectGroupBy:
      return <SelectGroupMenu />;
    case TableViewMenuPage.EditGroupBy:
      return <EditGroupMenu />;
    case TableViewMenuPage.Source:
      return <SourceMenu query={query} />;
    default:
      return <TableMenu {...props} />;
  }
}

function TableMenu({
  getReturnFocus,
}: Pick<TableViewMenuProps, "getReturnFocus">) {
  const { filterMenu } = useMenuCoordinator();
  const { canViewTableLogs, openTableLog } = useEditLog();

  const { table, propertySources } = useTableViewCtx();
  const database = useDatabaseCtx();
  const { locked, layout } = table.getTableGlobalState();
  const groupedColumn = table.getGroupedColumnInfo();
  const filterCount = countFilterRules(table.getFilters());
  const sortingCount = table.atoms.sorting.get().length;
  const openMenu = (page: TableViewMenuPage) =>
    table.setTableMenuState({ open: true, page });

  return (
    <>
      <MenuHeader id="view-settings" title="View Settings" />
      {database && <ViewMeta database={database} view={database.activeView} />}
      <DropdownMenuGroup>
        <DropdownMenuItem
          closeOnClick={false}
          icon={<LayoutIcon layout={layout} />}
          label="Layout"
          onClick={() => openMenu(TableViewMenuPage.Layout)}
        >
          <MenuItemSelect>
            {LAYOUT_OPTIONS.find((l) => l.value === layout)?.label}
          </MenuItemSelect>
        </DropdownMenuItem>
        <DropdownMenuItem
          icon={<Icon.FilterSmall />}
          label="Filter"
          onClick={() => filterMenu.handle.open(FILTER_MENU_TOOLBAR_TRIGGER_ID)}
        >
          <MenuItemSelect>{filterCount || ""}</MenuItemSelect>
        </DropdownMenuItem>
        <DropdownMenuItem
          closeOnClick={false}
          icon={<Icon.ArrowUpDown />}
          label="Sort"
          onClick={() => openMenu(TableViewMenuPage.Sort)}
        >
          <MenuItemSelect>{sortingCount || ""}</MenuItemSelect>
        </DropdownMenuItem>
        <DropdownMenuItem
          closeOnClick={false}
          icon={<Icon.SquareGridBelowLines />}
          label="Group"
          onClick={() =>
            openMenu(
              groupedColumn
                ? TableViewMenuPage.EditGroupBy
                : TableViewMenuPage.SelectGroupBy,
            )
          }
        >
          <MenuItemSelect>{groupedColumn?.name ?? ""}</MenuItemSelect>
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuLabel title="Data source settings" />
        <DropdownMenuItem
          closeOnClick={false}
          icon={<Icon.PathRoundEnds />}
          label="Source"
          disabled={!database}
          onClick={() => openMenu(TableViewMenuPage.Source)}
        >
          <MenuItemSelect>
            {database?.activeDataSource.name ?? propertySources?.databaseName}
          </MenuItemSelect>
        </DropdownMenuItem>
        <DropdownMenuItem
          closeOnClick={false}
          icon={<Icon.Sliders />}
          label="Edit properties"
          disabled={locked}
          onClick={() => openMenu(TableViewMenuPage.Props)}
        >
          <MenuItemSelect />
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem
          closeOnClick={false}
          {...(locked
            ? { icon: <Icon.LockOpen />, label: "Unlock database" }
            : { icon: <Icon.Lock />, label: "Lock database" })}
          onClick={table.toggleTableLocked}
        />
        {canViewTableLogs && (
          <DropdownMenuItem
            icon={<Icon.Clock />}
            label="Edit log"
            onClick={() => {
              const returnFocus = getReturnFocus?.();
              table.setTableMenuState({ open: false, page: null });
              openTableLog(returnFocus);
            }}
          />
        )}
      </DropdownMenuGroup>
    </>
  );
}
