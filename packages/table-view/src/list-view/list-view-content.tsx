import { useCallback, useState } from "react";
import type { DragEndEvent } from "@dnd-kit/react";
import type { SortingState } from "@tanstack/react-table";

import { Icon } from "@notion-kit/icons";
import { AlertModal } from "@notion-kit/ui/alert-modal";
import { Button, Dialog, Sortable } from "@notion-kit/ui/primitives";

import { Table } from "@/common";
import { getRowMoveIntent, type RowMoveIntent } from "@/common/row-dnd";
import { TableGroupedRow } from "@/table-body";
import { useTableViewCtx } from "@/table-contexts";

import { ListRow } from "./list-row";

export function ListViewContent() {
  const [pendingMove, setPendingMove] = useState<RowMoveIntent | null>(null);
  const { table } = useTableViewCtx();

  return (
    <table.Subscribe
      selector={(state) => ({
        sorting: state.sorting,
        grouping: state.grouping,
        groupingState: state.groupingState,
        expanded: state.expanded,
        columnOrder: state.columnOrder,
        columnVisibility: state.columnVisibility,
        columnsInfo: state.columnsInfo,
      })}
    >
      {({ sorting }) => (
        <ListViewContentInner
          sorting={sorting}
          pendingMove={pendingMove}
          setPendingMove={setPendingMove}
        />
      )}
    </table.Subscribe>
  );
}

interface ListViewContentInnerProps {
  sorting: SortingState;
  pendingMove: RowMoveIntent | null;
  setPendingMove: (intent: RowMoveIntent | null) => void;
}

function ListViewContentInner({
  sorting,
  pendingMove,
  setPendingMove,
}: ListViewContentInnerProps) {
  const { table } = useTableViewCtx();

  const rows = table.getRowModel().rows;

  const handleRowDragEnd = useCallback(
    (e: DragEndEvent) => {
      const isSorted = sorting.length > 0;
      const intent = getRowMoveIntent(table, e);
      if (!intent) return;
      if (!isSorted) return table.moveRow(intent);
      setPendingMove(intent);
    },
    [setPendingMove, sorting.length, table],
  );

  const handleConfirmRemoveSorting = () => {
    if (pendingMove) {
      table.resetSorting();
      table.moveRow(pendingMove);
    }
    setPendingMove(null);
  };

  return (
    <Table.Content
      data-notion-slot="notion-list-view"
      className="min-w-177 pb-0"
    >
      <table.Subscribe
        selector={(state) => ({
          locked: state.tableGlobal.locked,
          rowSelection: state.rowSelection,
        })}
      >
        {({ locked }) => (
          <div
            data-block-id="1fe35e0f-492c-80fd-8d7c-f7e953641770"
            className="flex flex-col py-1"
          >
            <Sortable.Root disabled={locked} onDragEnd={handleRowDragEnd}>
              <Sortable.List className="w-full">
                {rows.map((row) =>
                  row.getIsGrouped() ? (
                    <TableGroupedRow key={row.id} row={row} />
                  ) : (
                    <ListRow key={row.id} rowId={row.id} />
                  ),
                )}
              </Sortable.List>
            </Sortable.Root>
            {!locked && (
              <Button
                tabIndex={0}
                variant={null}
                size={null}
                className="flex h-7.5 w-full justify-normal rounded-md px-2 text-texTer"
                onClick={() => table.addRow()}
              >
                <Icon.Plus className="size-3.5 fill-current" />
                New page
              </Button>
            )}
          </div>
        )}
      </table.Subscribe>
      <Dialog
        open={pendingMove !== null}
        onOpenChange={(open) => {
          if (!open) setPendingMove(null);
        }}
      >
        <AlertModal
          title="Would you like to remove sorting?"
          primary="Remove"
          secondary="Don't remove"
          onTrigger={handleConfirmRemoveSorting}
        />
      </Dialog>
    </Table.Content>
  );
}
