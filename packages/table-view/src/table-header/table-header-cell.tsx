import { useState } from "react";

import { cn } from "@notion-kit/cn";
import { Icon } from "@notion-kit/icons";
import type { HeaderInstance, TableInstance } from "@notion-kit/table-hook";
import { IconBlock } from "@notion-kit/ui/icon-block";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  Sortable,
  TooltipDescription,
  TooltipPreset,
} from "@notion-kit/ui/primitives";

import { DefaultIcon } from "@/common";
import { PropMenu } from "@/menus";

type TableGlobalReader = Pick<TableInstance, "getTableGlobalState">;

interface TableHeaderCellProps {
  header: HeaderInstance;
  table: TableGlobalReader;
}

interface TableHeaderCellTriggerProps extends TableHeaderCellProps {
  render: React.ReactElement;
}

/**
 * Table Header Cell
 */
export function TableHeaderCell({ header, table }: TableHeaderCellProps) {
  const { locked } = table.getTableGlobalState();

  const style: React.CSSProperties = {
    width: header.column.getWidth(),
  };

  return (
    <Sortable.Item
      id={header.column.id}
      index={header.column.getIndex()}
      disabled={locked}
      dropAnimation={null}
      style={style}
      render={
        <div className="relative flex h-full cursor-grab flex-row whitespace-nowrap" />
      }
    >
      <TableHeaderCellTrigger
        header={header}
        table={table}
        render={
          <Sortable.Handle
            variant={null}
            size={null}
            id="notion-table-view-header-cell"
            className="flex h-full min-w-0 flex-1 items-center justify-normal gap-1 overflow-hidden rounded-none px-2 text-sm"
          />
        }
      />
      <TableHeaderCellResizer header={header} table={table} />
    </Sortable.Item>
  );
}

export function TableHeaderCellTrigger({
  header,
  table,
  render,
}: TableHeaderCellTriggerProps) {
  const info = header.column.getInfo();
  const isResizing = header.column.getIsResizing();
  const { locked } = table.getTableGlobalState();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <DropdownMenu
      modal={false}
      open={menuOpen}
      onOpenChange={(open, eventDetails) => {
        if (eventDetails.reason === "trigger-press") {
          eventDetails.cancel();
          return;
        }

        setMenuOpen(open);
      }}
    >
      <TooltipPreset
        description={
          info.description ? (
            <>
              <TooltipDescription text={info.name} />
              <TooltipDescription type="secondary" text={info.description} />
            </>
          ) : (
            info.name
          )
        }
        side="top"
      >
        <DropdownMenuTrigger
          disabled={locked}
          aria-label={info.name}
          data-table-header-slot="table-header-cell-trigger"
          className={cn(isResizing && "bg-transparent")}
          onClick={() => {
            if (!locked) setMenuOpen((open) => !open);
          }}
          render={render}
        >
          {info.icon ? (
            <IconBlock
              icon={info.icon}
              className="size-4 p-0 opacity-60 dark:opacity-45"
            />
          ) : (
            <DefaultIcon type={info.type} className="fill-icoTer" />
          )}
          <div className="truncate">{info.name}</div>
          {info.description ? (
            <Icon.Info className="size-3 fill-icoTer" />
          ) : null}
        </DropdownMenuTrigger>
      </TooltipPreset>
      <DropdownMenuContent align="start" sideOffset={0} className="w-55">
        <PropMenu view="table" propId={header.column.id} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function TableHeaderCellResizer({ header }: TableHeaderCellProps) {
  const info = header.column.getInfo();
  const isResizing = header.column.getIsResizing();
  const onResizeStart = header.getResizeHandler();
  const onResizeEnd = () => header.column.handleResizeEnd();

  return (
    <div className="absolute right-0 z-10 w-0 grow-0">
      <Button
        render={<div />}
        variant="ghost"
        size={null}
        role="separator"
        aria-label={`Resize ${info.name}`}
        aria-orientation="vertical"
        data-table-header-slot="table-header-cell-resizer"
        tabIndex={-1}
        className={cn(
          "-mt-px ml-[-3px] h-[34px] w-[5px] animate-bg-out cursor-col-resize bg-transparent hover:bg-bluBacAccPri/80",
          isResizing && "bg-bluBacAccPri/80",
        )}
        onMouseDown={onResizeStart}
        onMouseUp={onResizeEnd}
        onTouchStart={onResizeStart}
        onTouchEnd={onResizeEnd}
      />
    </div>
  );
}
