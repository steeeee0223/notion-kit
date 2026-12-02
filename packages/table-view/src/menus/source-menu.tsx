import { Icon } from "@notion-kit/icons";
import { IconBlock } from "@notion-kit/ui/icon-block";
import {
  DropdownMenuEmpty,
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

/**
 * @summary The menu that links the current view to a data source
 */
export function SourceMenu() {
  const { table } = useTableViewCtx();
  const database = useDatabaseCtx();
  if (!database) return null;

  const { activeView, changeViewSource, createDataSource } = database;
  /** Table-local state such as sorting refers to the previous source. */
  const linkSource = (link: () => void) => {
    table.reset();
    link();
    table.setTableMenuState({ open: true, page: null });
  };
  const { dataSources } = database.database;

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
          {dataSources.map((dataSource) => (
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
              disabled={
                !database.canEdit && dataSource.id !== activeView.dataSourceId
              }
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
        </DropdownMenuGroup>
        <DropdownMenuEmpty>No results</DropdownMenuEmpty>
      </DropdownMenuList>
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
    </>
  );
}
