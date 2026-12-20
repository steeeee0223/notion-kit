import { Icon } from "@notion-kit/icons";
import type { RowInstance } from "@notion-kit/table-hook";
import type { ComparableValue } from "@notion-kit/table-hook/plugins";
import { Button, Checkbox } from "@notion-kit/ui/primitives";

import { GroupActions, Row } from "@/common";
import { useTableViewCtx } from "@/table-contexts";

interface TableGroupedRowProps {
  row: RowInstance;
}

export function TableGroupedRow({ row }: TableGroupedRowProps) {
  const { table, plugins } = useTableViewCtx();
  const groupId = row.groupingColumnId;
  if (!groupId) {
    console.error(`No grouping column id found for the grouped row ${row.id}`);
    return null;
  }

  const { layout, locked } = table.getTableGlobalState();
  const uiPlugin = plugins.getUiPlugin(table.getColumnPlugin(groupId).id);
  const groupSelectionState = row.getGroupSelectionState();
  const showSelection = (layout === "table" || layout === "list") && !locked;

  return (
    <Row.Root role="group" aria-label={`Group ${row.id}`} className="h-11">
      <Row.ActionPortal
        display={groupSelectionState !== "unchecked" ? "content" : "none"}
      >
        {showSelection && (
          <Row.ActionContent>
            <Checkbox
              id={`group-select-${row.id}`}
              size="sm"
              checked={groupSelectionState === "checked"}
              indeterminate={groupSelectionState === "indeterminate"}
              aria-label={`Select group ${row.id}`}
              className="cursor-pointer rounded-xs accent-bluBacAccPri"
              onCheckedChange={() => row.toggleGroupSelection()}
            />
          </Row.ActionContent>
        )}
      </Row.ActionPortal>
      <Row.StickyContent className="overflow-hidden">
        {/* Expand button */}
        <Button
          tabIndex={0}
          variant="ghost"
          color="primary"
          size="icon-xs"
          aria-expanded={row.getIsExpanded()}
          aria-label={row.getIsExpanded() ? "Close" : "Open"}
          onPointerDown={row.getToggleExpandedHandler()}
        >
          <Icon.ArrowCaretFillSmall
            className="size-[0.8em] transition-[rotate]"
            side={row.getIsExpanded() ? "down" : "right"}
          />
        </Button>
        {/* Grouped value */}
        <div className="flex max-w-100 items-center overflow-hidden px-2 text-sm/6 font-medium whitespace-nowrap">
          {uiPlugin.renderGroupingValue({
            table: table as never,
            value: row.groupingValue as ComparableValue,
          })}
        </div>
        {/* Count */}
        {row.getShouldShowGroupAggregates() && (
          <Button variant="ghost" size="xs" color="tertiary">
            {row.subRows.length}
          </Button>
        )}
        {/* Group actions */}
        <GroupActions
          className="opacity-0 group-hover/row:opacity-100"
          row={row}
        />
      </Row.StickyContent>
    </Row.Root>
  );
}
