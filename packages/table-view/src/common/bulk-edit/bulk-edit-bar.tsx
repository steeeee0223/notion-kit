import { ButtonGroup } from "@notion-kit/ui/primitives";

import { BulkEditorScope } from "@/plugins/renderers";
import { useTableViewCtx } from "@/table-contexts";

import { BulkActionMenu } from "./bulk-action-menu";

export function BulkEditBar({ disabled }: { disabled?: boolean }) {
  const { table, plugins } = useTableViewCtx();

  return (
    <table.Subscribe
      selector={(state) => ({
        layout: state.tableGlobal.layout,
        locked: state.tableGlobal.locked,
        rowSelection: state.rowSelection,
        columnOrder: state.columnOrder,
        columnVisibility: state.columnVisibility,
        columnsInfo: state.columnsInfo,
      })}
    >
      {({ layout, locked }) => {
        if (layout === "board") return null;
        const rowIds = table.getSelectedRowIds();
        if (!rowIds.length) return null;
        const columns = table.getVisibleLeafColumns().filter((column) => {
          return Boolean(
            plugins.getUiPlugin(column.getInfo().type).renderBulkEditor,
          );
        });
        return (
          <ButtonGroup
            aria-label="Bulk edit"
            data-testid="bulk-edit-bar"
            className="sticky inset-s-0 top-0 z-(--z-row) max-w-full overflow-x-auto bg-bacPri whitespace-nowrap shadow-sm"
          >
            <span className="inline-flex items-center rounded-s-sm border border-borPriTra px-2.5 text-sm text-bluTexAccPri">
              {rowIds.length} row{rowIds.length === 1 ? "" : "s"} selected
            </span>
            {columns.map((column) => (
              <BulkEditColumn
                key={column.id}
                columnId={column.id}
                disabled={disabled ?? locked}
              />
            ))}
            <BulkActionMenu rowIds={rowIds} />
          </ButtonGroup>
        );
      }}
    </table.Subscribe>
  );
}

interface BulkEditColumnProps {
  columnId: string;
  disabled?: boolean;
}

function BulkEditColumn({ columnId, disabled }: BulkEditColumnProps) {
  const { table, plugins } = useTableViewCtx();
  const column = table.getColumn(columnId);
  if (!column) return null;

  const plugin = column.getPlugin();
  const uiPlugin = plugins.getUiPlugin(plugin.id);
  return (
    <BulkEditorScope disabled={disabled}>
      {uiPlugin.renderBulkEditor?.({ column }) ?? null}
    </BulkEditorScope>
  );
}
