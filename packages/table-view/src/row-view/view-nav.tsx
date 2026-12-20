import { useHotkeys } from "react-hotkeys-hook";
import { v4 } from "uuid";

import { Icon } from "@notion-kit/icons";
import { ROW_VIEW_OPTIONS, RowViewType } from "@notion-kit/table-hook";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  Separator,
  TooltipDescription,
  TooltipPreset,
} from "@notion-kit/ui/primitives";
import { KEYBOARD } from "@notion-kit/utils";

import { RowViewIcon } from "@/common";
import { useEditLog } from "@/edit-log/edit-log-provider";
import { useTableViewCtx } from "@/table-contexts";

interface ViewNavProps {
  rowId: string;
}

export function ViewNav({ rowId }: ViewNavProps) {
  const { isOpen } = useEditLog();
  const { table } = useTableViewCtx();
  const { rowView } = table.getTableGlobalState();
  const rows = table
    .getRowModel()
    .flatRows.filter((row) => !row.getIsGrouped());
  const rowIndex = rows.findIndex((row) => row.id === rowId);
  const previousRowId = rowIndex > 0 ? rows[rowIndex - 1]?.id : undefined;
  const nextRowId =
    rowIndex >= 0 && rowIndex < rows.length - 1
      ? rows[rowIndex + 1]?.id
      : undefined;

  /** Keyboard shortcut */
  useHotkeys("esc", () => table.openRow(null), {
    ignoreEventWhen: () => isOpen(),
    preventDefault: true,
  });
  useHotkeys(
    "meta+enter",
    () => table.openRowInFullPage(rowId),
    { ignoreEventWhen: () => isOpen(), preventDefault: true },
    [rowId],
  );

  return (
    <div className="flex h-11 items-center justify-between px-3">
      <div className="grid grid-flow-col items-center gap-0.5">
        {rowView !== "center" && (
          <TooltipPreset
            className="z-999"
            description={
              <>
                <TooltipDescription text="Close" />
                <TooltipDescription type="secondary" text="Escape" />
              </>
            }
          >
            <Button
              variant="ghost"
              color="tertiary"
              size="icon-xs"
              aria-label="Close row"
              onClick={() => table.openRow(null)}
            >
              <Icon.ArrowChevronDoubleBackward className="size-5 rotate-180" />
            </Button>
          </TooltipPreset>
        )}
        {rowView !== "full" && (
          <TooltipPreset
            className="z-999"
            description={
              <>
                <TooltipDescription text="Open in full page" />
                <TooltipDescription
                  type="secondary"
                  text={KEYBOARD.CMD + KEYBOARD.ENTER}
                />
              </>
            }
          >
            <Button
              variant="ghost"
              color="tertiary"
              size="icon-xs"
              aria-label="Open in full page"
              onClick={() => table.openRowInFullPage(rowId)}
            >
              <Icon.ArrowExpandDiagonalSmall className="size-5" />
            </Button>
          </TooltipPreset>
        )}
        <Separator
          orientation="vertical"
          className="mx-1 data-[orientation=vertical]:h-4"
        />
        <DropdownMenu>
          <TooltipPreset className="z-999" description="Switch peek mode">
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon-xs">
                  <RowViewIcon rowView={rowView} className="fill-icoTer" />
                </Button>
              }
            />
          </TooltipPreset>
          <DropdownMenuContent className="z-999 w-52">
            <DropdownMenuRadioGroup
              value={rowView}
              onValueChange={(view: RowViewType) => {
                if (rowView === view) return;
                const actionId = v4();
                table.setTableGlobalState(
                  (v) => ({
                    ...v,
                    rowView: view,
                  }),
                  (previous, next) => ({
                    id: actionId,
                    type: "view.row_display.change",
                    payload: {
                      previousRowView: previous.rowView,
                      nextRowView: next.rowView,
                    },
                  }),
                );
              }}
            >
              {Object.entries(ROW_VIEW_OPTIONS).map(([key, option]) => {
                const view = key as RowViewType;
                return (
                  <DropdownMenuRadioItem
                    key={view}
                    value={view}
                    icon={<RowViewIcon rowView={view} />}
                    label={option.label}
                  />
                );
              })}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="z-10 flex shrink-0 grow-0 items-center justify-end gap-0.5 pl-3">
        <Button
          variant="ghost"
          color="tertiary"
          size="icon-xs"
          aria-label="Previous row"
          disabled={!previousRowId}
          onClick={() => previousRowId && table.openRow(previousRowId)}
        >
          <Icon.Chevron side="left" />
        </Button>
        <Button
          variant="ghost"
          color="tertiary"
          size="icon-xs"
          aria-label="Next row"
          disabled={!nextRowId}
          onClick={() => nextRowId && table.openRow(nextRowId)}
        >
          <Icon.Chevron />
        </Button>
        <Button variant="ghost" color="tertiary" size="icon-xs">
          <Icon.Dots />
        </Button>
      </div>
    </div>
  );
}
