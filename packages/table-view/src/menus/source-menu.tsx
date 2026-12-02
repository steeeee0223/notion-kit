import { useState } from "react";

import { Icon } from "@notion-kit/icons";
import { IconBlock } from "@notion-kit/ui/icon-block";
import {
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuInput,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuList,
  DropdownMenuSeparator,
  MenuItemCheck,
} from "@notion-kit/ui/primitives";

import { MenuHeader } from "@/common";
import { useDatabaseCtx } from "@/database/database-context";
import { useTableViewCtx } from "@/table-contexts";

const MAX_COLLAPSED_SOURCES = 5;

/**
 * @summary The menu that links the current view to a data source
 */
export function SourceMenu({ query }: { query: string }) {
  const { table } = useTableViewCtx();
  const database = useDatabaseCtx();
  const { contains } = DropdownMenu.useFilter();
  const [expanded, setExpanded] = useState(false);
  if (!database) return null;

  const { activeView, changeViewSource, createDataSource } = database;
  /** Table-local state such as sorting refers to the previous source. */
  const linkSource = (link: () => void) => {
    table.reset();
    link();
    table.setTableMenuState({ open: true, page: null });
  };
  const dataSources = database.database.dataSources.filter(({ name }) =>
    contains(name, query),
  );
  const collapsed = !expanded && query.length === 0;
  const shownDataSources = collapsed
    ? dataSources.slice(0, MAX_COLLAPSED_SOURCES)
    : dataSources;
  const hiddenCount = dataSources.length - shownDataSources.length;

  return (
    <>
      <MenuHeader
        title="Source"
        onBack={() => table.setTableMenuState({ open: true, page: null })}
      />
      <DropdownMenuInput
        aria-label="Search data sources"
        placeholder="Link to a data source..."
      />
      <DropdownMenuList>
        <DropdownMenuGroup>
          <DropdownMenuLabel title="Existing data sources" />
          {shownDataSources.map((dataSource) => (
            <DropdownMenuItem
              key={dataSource.id}
              label={dataSource.name}
              icon={
                dataSource.icon ? (
                  <IconBlock icon={dataSource.icon} />
                ) : (
                  <Icon.ViewTable />
                )
              }
              closeOnClick={false}
              onClick={() =>
                dataSource.id === activeView.dataSourceId
                  ? table.setTableMenuState({ open: true, page: null })
                  : linkSource(() =>
                      changeViewSource(activeView.id, dataSource.id),
                    )
              }
            >
              {dataSource.id === activeView.dataSourceId && <MenuItemCheck />}
            </DropdownMenuItem>
          ))}
          {hiddenCount > 0 && (
            <DropdownMenuItem
              variant="secondary"
              closeOnClick={false}
              icon={<Icon.Dots />}
              label={`Show ${hiddenCount} more`}
              onClick={() => setExpanded(true)}
            />
          )}
        </DropdownMenuGroup>
        {dataSources.length === 0 && (
          <div className="flex min-h-7 items-center px-3 py-2 text-start text-sm/tight text-muted">
            No results
          </div>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            variant="secondary"
            closeOnClick={false}
            icon={<Icon.SquareOnSquarePlus />}
            label="New data source"
            onClick={() => linkSource(() => createDataSource(activeView.id))}
          />
        </DropdownMenuGroup>
      </DropdownMenuList>
    </>
  );
}
