import { useMemo, useState } from "react";

import type { LayoutType, Row } from "@notion-kit/table-hook";
import {
  Button,
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxItem,
  ComboboxList,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@notion-kit/ui/primitives";

import {
  getCalendarRows,
  toCalendarEvent,
} from "@/calendar-view/calendar-adapter";
import { resolveViewProperty } from "@/common/use-view-property";
import { toMapPlace } from "@/map-view/map-adapter";
import { PropertySearch } from "@/plugins/property-cell";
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
        const titleId = columnOrder.find(
          (id) => columnsInfo[id]?.type === "title",
        );
        const rows = getCalendarRows(table.getSortedRowModel().rows).flatMap(
          (row): MissingRow[] =>
            config.isMissing(row.original, property.id)
              ? [
                  {
                    id: row.id,
                    title: titleId
                      ? String(row.original.properties[titleId]?.value ?? "")
                      : "",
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
  const [open, setOpen] = useState(false);
  const items = useMemo(
    () =>
      Combobox.createItems(rows, {
        getValue: ({ id }) => id,
        getLabel: ({ title }) => title || "New page",
      }),
    [rows],
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button variant="hint" size="sm" className="h-7 px-2">
            {label} ({rows.length > 99 ? "99+" : rows.length})
          </Button>
        }
      />
      <PopoverContent align="end" className="w-72 p-0">
        <Combobox
          inline
          open
          items={items}
          value={null}
          onValueChange={(id: string | null) => {
            if (!id) return;
            setOpen(false);
            table.openRow(id);
          }}
        >
          <PropertySearch
            label="Search pages"
            placeholder="Search for a page..."
          />
          <ComboboxContent variant="inline">
            <ComboboxEmpty>No matches.</ComboboxEmpty>
            <ComboboxList>
              <ComboboxGroup>
                <ComboboxCollection>
                  {(row: MissingRow) => (
                    <ComboboxItem
                      key={row.id}
                      value={row.id}
                      label={row.title || "New page"}
                      showIndicator={false}
                    />
                  )}
                </ComboboxCollection>
              </ComboboxGroup>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </PopoverContent>
    </Popover>
  );
}
