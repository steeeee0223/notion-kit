import { IconBlock } from "@notion-kit/ui/icon-block";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  TooltipDescription,
  TooltipPreset,
} from "@notion-kit/ui/primitives";

import { Cell, DefaultIcon } from "@/common";
import { PropMenu } from "@/menus";
import { useTableViewCtx } from "@/table-contexts";

interface ViewPropsProps {
  rowId: string;
}

export function ViewProps({ rowId }: ViewPropsProps) {
  const { table } = useTableViewCtx();
  const { locked } = table.getTableGlobalState();
  const row = table.getRow(rowId);

  return (
    <div className="flex flex-col gap-2 pt-2">
      <div role="table">
        {row.getVisibleCells().map((cell) => {
          const colId = cell.column.id;
          const info = cell.column.getInfo();

          // Skip title property
          if (info.type === "title") return null;
          return (
            <div
              key={`${colId}:${locked}`}
              role="row"
              className="relative mb-1 flex w-full gap-1"
            >
              <div
                role="cell"
                id={colId}
                className="flex h-[34px] w-40 max-w-40 min-w-0 shrink-0 items-center text-texSec"
              >
                <DropdownMenu>
                  <TooltipPreset
                    side="left"
                    description={
                      info.description ? (
                        <>
                          <TooltipDescription text={info.name} />
                          <TooltipDescription
                            type="secondary"
                            text={info.description}
                          />
                        </>
                      ) : (
                        info.name
                      )
                    }
                  >
                    <DropdownMenuTrigger
                      disabled={locked}
                      render={
                        <Button
                          variant={null}
                          size={null}
                          className="flex size-full max-w-full justify-normal rounded-sm px-1.5"
                        >
                          {info.icon ? (
                            <IconBlock
                              icon={info.icon}
                              className="size-4 p-0 opacity-60 dark:opacity-45"
                            />
                          ) : (
                            <DefaultIcon
                              type={info.type}
                              className="fill-icoTer"
                            />
                          )}
                          <div className="truncate">{info.name}</div>
                        </Button>
                      }
                    />
                  </TooltipPreset>
                  <DropdownMenuContent
                    align="start"
                    sideOffset={0}
                    className="w-60"
                  >
                    <PropMenu view="row" propId={colId} />
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div
                role="cell"
                data-block-id={rowId}
                inert={locked ? true : undefined}
                className="flex h-full min-w-0 flex-[1_1_auto] flex-wrap"
              >
                <Cell.Root cell={cell} table={table} surface="row-view">
                  <Cell.Content />
                </Cell.Root>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
