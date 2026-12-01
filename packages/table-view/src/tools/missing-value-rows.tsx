import type { LayoutType, Row } from "@notion-kit/table-hook";
import { IconBlock } from "@notion-kit/ui/icon-block";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuEmpty,
  DropdownMenuFilter,
  DropdownMenuGroup,
  DropdownMenuInput,
  DropdownMenuItem,
  DropdownMenuList,
  DropdownMenuTrigger,
} from "@notion-kit/ui/primitives";

import {
  getCalendarRows,
  toCalendarEvent,
} from "@/calendar-view/calendar-adapter";
import { resolveViewProperty } from "@/common/use-view-property";
import { toMapPlace } from "@/map-view/map-adapter";
import { useTableViewCtx } from "@/table-contexts";
import { toTimelineFeature } from "@/timeline-view/timeline-adapter";

const MISSING_VALUE: Partial<
  Record<
    LayoutType,
    {
      type: string;
      label: string;
      isMissing: (row: Row, propertyId: string) => boolean;
    }
  >
> = {
  calendar: {
    type: "date",
    label: "No date",
    isMissing: (row, id) => !toCalendarEvent(row, id, "", "UTC"),
  },
  timeline: {
    type: "date",
    label: "No date",
    isMissing: (row, id) => !toTimelineFeature(row, id, ""),
  },
  map: {
    type: "location",
    label: "No place",
    isMissing: (row, id) => !toMapPlace(row, id),
  },
};

interface MissingRow {
  id: string;
  title: string;
  icon: Row["icon"];
}

/** Lists the rows a date or map layout cannot place. */
export function MissingValueRows() {
  const { table } = useTableViewCtx();

  return (
    <table.Subscribe
      selector={(state) => ({
        layout: state.tableGlobal.layout,
        columnOrder: state.columnOrder,
        columnsInfo: state.columnsInfo,
        datePropertyId: state.tableGlobal.dateView!.datePropertyId,
        locationPropertyId: state.tableGlobal.mapView!.locationPropertyId,
        sorting: state.sorting,
        grouping: state.grouping,
        globalFilter: state.globalFilter as unknown,
        columnFilters: state.columnFilters,
        filters: state.tableGlobal.filters,
      })}
    >
      {({ layout, columnOrder, columnsInfo, ...view }) => {
        const config = MISSING_VALUE[layout];
        if (!config) return null;
        const property = resolveViewProperty(
          columnOrder.flatMap((id) =>
            columnsInfo[id] ? [columnsInfo[id]] : [],
          ),
          config.type,
          layout === "map" ? view.locationPropertyId : view.datePropertyId,
        );
        if (!property) return null;
        const rows = getCalendarRows(table.getSortedRowModel().rows).flatMap(
          (row): MissingRow[] =>
            config.isMissing(row.original, property.id)
              ? [
                  {
                    id: row.id,
                    title: row.getTitleCell().cell.value,
                    icon: row.original.icon,
                  },
                ]
              : [],
        );
        if (rows.length === 0) return null;
        return <MissingValueRowsMenu label={config.label} rows={rows} />;
      }}
    </table.Subscribe>
  );
}

function MissingValueRowsMenu({
  label,
  rows,
}: {
  label: string;
  rows: MissingRow[];
}) {
  const { table } = useTableViewCtx();

  return (
    <DropdownMenuFilter>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="hint" size="sm" className="h-7 px-2">
              {label} ({rows.length > 99 ? "99+" : rows.length})
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="w-72">
          <DropdownMenuInput
            aria-label="Search pages"
            placeholder="Search for a page..."
          />
          <DropdownMenuEmpty>No matches.</DropdownMenuEmpty>
          <DropdownMenuList>
            <DropdownMenuGroup>
              {rows.map((row) => (
                <DropdownMenuItem
                  key={row.id}
                  icon={
                    row.icon && (
                      <IconBlock icon={row.icon} className="size-4 p-0" />
                    )
                  }
                  label={row.title.trim() || "New page"}
                  onClick={() => table.openRow(row.id)}
                />
              ))}
            </DropdownMenuGroup>
          </DropdownMenuList>
        </DropdownMenuContent>
      </DropdownMenu>
    </DropdownMenuFilter>
  );
}
