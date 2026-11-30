import { v4 } from "uuid";

import { cn } from "@notion-kit/cn";
import {
  LAYOUT_OPTIONS,
  ROW_VIEW_OPTIONS,
  type ColumnInfo,
  type DateViewState,
  type LayoutType,
  type RowViewType,
  type TableInstance,
} from "@notion-kit/table-hook";
import {
  Button,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  MenuItemAction,
} from "@notion-kit/ui/primitives";

import { LayoutIcon, MenuHeader, RowViewIcon } from "@/common";
import { isUsableDateProperty } from "@/date-view/date-property";
import { useTableViewCtx } from "@/table-contexts";

import { getGroupableColumns } from "./select-group-menu";

const DATE_VIEW_RANGE_OPTIONS = {
  timeline: [
    { value: "daily", label: "Day" },
    { value: "monthly", label: "Month" },
    { value: "quarterly", label: "Quarter" },
  ],
  calendar: [
    { value: "monthly", label: "Month" },
    { value: "weekly", label: "Week" },
    { value: "daily", label: "Day" },
  ],
} satisfies Record<
  "timeline" | "calendar",
  { value: DateViewState["range"]; label: string }[]
>;

export function LayoutMenu() {
  const { table } = useTableViewCtx();

  return (
    <table.Subscribe
      selector={(state) => ({
        currentLayout: state.tableGlobal.layout,
        locked: Boolean(state.tableGlobal.locked),
        dateView: state.tableGlobal.dateView!,
        locationPropertyId: state.tableGlobal.mapView!.locationPropertyId,
        groupingColId: state.grouping.at(0),
        columnOrder: state.columnOrder,
        columnsInfo: state.columnsInfo,
      })}
    >
      {(state) => <LayoutMenuContent {...state} />}
    </table.Subscribe>
  );
}

function LayoutMenuContent({
  locked,
  currentLayout,
  dateView,
  locationPropertyId,
  groupingColId,
  columnOrder,
  columnsInfo,
}: {
  locked: boolean;
  currentLayout: LayoutType;
  dateView: DateViewState;
  locationPropertyId: string | null;
  groupingColId: string | undefined;
  columnOrder: string[];
  columnsInfo: ReturnType<TableInstance["atoms"]["columnsInfo"]["get"]>;
}) {
  const { table } = useTableViewCtx();
  const usableProperties = (isUsable: (property: ColumnInfo) => boolean) =>
    columnOrder.flatMap((id) => {
      const property = columnsInfo[id];
      return property && isUsable(property) ? [property] : [];
    });

  return (
    <>
      <MenuHeader
        title="Layout"
        onBack={() => table.setTableMenuState({ open: true, page: null })}
      />
      <DropdownMenuGroup>
        <div className="grid grid-cols-3 gap-2 p-2 pb-0">
          {LAYOUT_OPTIONS.map((layout) => (
            <Button
              key={layout.value}
              aria-selected={currentLayout === layout.value}
              onClick={() => table.setTableLayout(layout.value)}
              className={cn(
                "flex flex-col gap-0 p-1.5 text-xs text-secondary [&_svg]:my-1 [&_svg]:fill-current",
                "aria-selected:text-blue aria-selected:shadow-notion",
              )}
              // TODO Not all layouts are implemented yet
              disabled={
                locked ||
                (layout.value !== "table" &&
                  layout.value !== "list" &&
                  layout.value !== "board" &&
                  layout.value !== "timeline" &&
                  layout.value !== "calendar")
              }
            >
              <LayoutIcon layout={layout.value} />
              <div className="text-center">{layout.label}</div>
            </Button>
          ))}
        </div>
      </DropdownMenuGroup>
      <DropdownMenuGroup>
        {currentLayout === "board" && (
          <PropertyMenu
            label="Group by"
            locked={locked}
            current={groupingColId}
            properties={getGroupableColumns(table, columnOrder, columnsInfo)}
            onSelect={table.setGroupingColumn}
          />
        )}
        {(currentLayout === "timeline" || currentLayout === "calendar") && (
          <>
            <PropertyMenu
              label={
                currentLayout === "calendar" ? "Calendar by" : "Timeline by"
              }
              locked={locked}
              current={dateView.datePropertyId}
              properties={usableProperties(isUsableDateProperty)}
              fallbackToFirst
              onSelect={(propertyId) =>
                table.setDateViewDateProperty(propertyId)
              }
            />
            <DateRangeMenu
              locked={locked}
              layout={currentLayout}
              current={dateView.range}
            />
          </>
        )}
        {currentLayout === "map" && (
          <PropertyMenu
            label="Map by"
            locked={locked}
            current={locationPropertyId}
            properties={usableProperties(isUsableLocationProperty)}
            fallbackToFirst
            onSelect={(propertyId) =>
              table.setMapViewLocationProperty(propertyId)
            }
          />
        )}
        <RowViewMenu locked={locked} />
      </DropdownMenuGroup>
    </>
  );
}

function isUsableLocationProperty(property: ColumnInfo) {
  return (
    property.type === "location" && !property.hidden && !property.isDeleted
  );
}

function PropertyMenu({
  label,
  locked,
  current,
  properties,
  fallbackToFirst = false,
  onSelect,
}: {
  label: string;
  locked: boolean;
  current: string | null | undefined;
  properties: ColumnInfo[];
  /** Show the first property when `current` is unset or no longer usable. */
  fallbackToFirst?: boolean;
  onSelect: (propertyId: string) => void;
}) {
  const currentProperty =
    properties.find((property) => property.id === current) ??
    (fallbackToFirst ? properties.at(0) : undefined);

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger
        disabled={locked || properties.length === 0}
        label={label}
      >
        <MenuItemAction className="flex items-center text-muted">
          {currentProperty?.name ?? "None"}
        </MenuItemAction>
      </DropdownMenuSubTrigger>
      <DropdownMenuContent sideOffset={-4} className="w-64">
        <DropdownMenuRadioGroup
          value={currentProperty?.id ?? ""}
          onValueChange={(propertyId: string) => {
            if (locked || propertyId === currentProperty?.id) return;
            onSelect(propertyId);
          }}
        >
          {properties.map((property) => (
            <DropdownMenuRadioItem
              key={property.id}
              value={property.id}
              closeOnClick={false}
              label={property.name}
            />
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenuSub>
  );
}

function DateRangeMenu({
  locked,
  layout,
  current,
}: {
  locked: boolean;
  layout: "calendar" | "timeline";
  current: DateViewState["range"];
}) {
  const { table } = useTableViewCtx();
  const options = DATE_VIEW_RANGE_OPTIONS[layout];

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger
        disabled={locked}
        label={layout === "calendar" ? "Show calendar as" : "Show timeline as"}
      >
        <MenuItemAction className="flex items-center text-muted">
          {options.find((option) => option.value === current)?.label}
        </MenuItemAction>
      </DropdownMenuSubTrigger>
      <DropdownMenuContent sideOffset={-4} className="w-64">
        <DropdownMenuRadioGroup
          value={current}
          onValueChange={(range: DateViewState["range"]) => {
            if (locked || range === current) return;
            table.setDateViewRange(range);
          }}
        >
          {options.map((option) => (
            <DropdownMenuRadioItem
              key={option.value}
              value={option.value}
              closeOnClick={false}
              label={option.label}
            />
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenuSub>
  );
}

function RowViewMenu({ locked }: { locked: boolean }) {
  const { table } = useTableViewCtx();

  return (
    <table.Subscribe selector={(state) => state.tableGlobal.rowView}>
      {(current) => (
        <DropdownMenuSub>
          <DropdownMenuSubTrigger disabled={locked} label="Open pages in">
            <MenuItemAction className="flex items-center text-muted">
              {ROW_VIEW_OPTIONS[current].label}
            </MenuItemAction>
          </DropdownMenuSubTrigger>
          <DropdownMenuContent sideOffset={-4} className="w-64">
            <DropdownMenuRadioGroup
              value={current}
              onValueChange={(rowView: RowViewType) => {
                if (locked || rowView === current) return;
                const actionId = v4();
                table.setTableGlobalState(
                  (v) => ({ ...v, rowView }),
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
              {Object.entries(ROW_VIEW_OPTIONS).map(([value, option]) => {
                const rowView = value as RowViewType;
                return (
                  <DropdownMenuRadioItem
                    key={rowView}
                    value={rowView}
                    closeOnClick={false}
                    icon={<RowViewIcon rowView={rowView} />}
                    label={option.label}
                    desc={option.desc}
                  />
                );
              })}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenuSub>
      )}
    </table.Subscribe>
  );
}
