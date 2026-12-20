import { useRef, useState } from "react";

import { cn } from "@notion-kit/cn";
import { Icon } from "@notion-kit/icons";
import type { RowInstance } from "@notion-kit/table-hook";
import {
  Button,
  Checkbox,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuFilter,
  DropdownMenuTrigger,
  Sortable,
  TooltipDescription,
  TooltipPreset,
} from "@notion-kit/ui/primitives";

import { RowActionMenu } from "@/menus";

import { Row } from "./table";

interface RowActionGroupProps {
  className?: string;
  row: RowInstance;
}

export function RowActionGroup({ className, row }: RowActionGroupProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const addNextRow = (event: React.MouseEvent) => {
    row.table.addRow({
      id: row.id,
      at: event.altKey ? "prev" : "next",
    });
  };

  return (
    <Row.ActionContent
      data-slot="row-action-group"
      className={cn(
        "group-data-dragging/row:opacity-100",
        "has-[button[aria-expanded='true']]:opacity-100",
        className,
      )}
    >
      <TooltipPreset
        description={
          <>
            <TooltipDescription text="Click to add below" />
            <TooltipDescription
              type="secondary"
              text="Option-click to add above"
            />
          </>
        }
        className="text-center"
      >
        <Button
          variant="ghost"
          color="tertiary"
          size="icon-xs"
          aria-label="Add row"
          onClick={addNextRow}
        >
          <Icon.Plus className="size-3.5" />
        </Button>
      </TooltipPreset>
      <DropdownMenuFilter>
        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
          <TooltipPreset
            description={
              <>
                <TooltipDescription text="Drag to move" />
                <TooltipDescription text="Click to open menu" />
              </>
            }
            className="text-center"
          >
            <DropdownMenuTrigger
              ref={triggerRef}
              render={
                <Sortable.Handle
                  aria-label="Row actions"
                  className="h-6 w-4.5"
                />
              }
            />
          </TooltipPreset>
          <DropdownMenuContent className="w-[265px]" side="right" align="start">
            <RowActionMenu
              rowId={row.id}
              onClose={() => setMenuOpen(false)}
              getReturnFocus={() => triggerRef.current}
            />
          </DropdownMenuContent>
        </DropdownMenu>
      </DropdownMenuFilter>
      <Checkbox
        id={`row-select-${row.id}`}
        size="sm"
        checked={row.getIsSelected()}
        className="ml-1.5 cursor-pointer rounded-xs accent-bluBacAccPri"
        aria-label={`Select row ${row.id}`}
        onCheckedChange={(checked) => row.toggleSelected(checked)}
      />
    </Row.ActionContent>
  );
}
