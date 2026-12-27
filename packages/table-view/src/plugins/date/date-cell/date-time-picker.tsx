import {
  calendarDateToTs,
  type DateConfig,
  type DateData,
} from "@notion-kit/table-hook/plugins";
import {
  Button,
  Calendar,
  MenuGroup,
  MenuItem,
  MenuItemSelect,
  MenuItemSwitch,
  Separator,
} from "@notion-kit/ui/primitives";
import { TimezoneMenu } from "@notion-kit/ui/timezone-menu";

import type { CellEditorProps } from "@/plugins/renderers";

import { DateFormatMenu, TimeFormatMenu } from "../common";
import { DateRangeInput } from "./date-range-input";

type DateTimePickerProps = Pick<
  CellEditorProps<DateData, DateConfig>,
  "data" | "config" | "onChange" | "onConfigChange"
>;

export function DateTimePicker({
  data,
  config,
  onChange,
  onConfigChange,
}: DateTimePickerProps) {
  const start = data.start ? new Date(data.start) : undefined;
  const end = data.end ? new Date(data.end) : undefined;

  return (
    <div className="flex w-62 flex-col">
      <DateRangeInput
        className="pb-0"
        value={data}
        onChange={onChange}
        tz={config.tz}
      />
      {data.endDate ? (
        <Calendar
          mode="range"
          defaultMonth={start}
          selected={{ from: start, to: end }}
          onSelect={(selected) => {
            onChange((v) => ({
              ...v,
              start:
                selected?.from !== undefined
                  ? calendarDateToTs(
                      selected.from,
                      config,
                      v.includeTime ? v.start : undefined,
                    )
                  : v.start,
              end:
                selected?.to !== undefined
                  ? calendarDateToTs(
                      selected.to,
                      config,
                      v.includeTime ? v.end : undefined,
                    )
                  : v.end,
            }));
          }}
        />
      ) : (
        <Calendar
          mode="single"
          defaultMonth={start}
          selected={start}
          onSelect={(selected) => {
            onChange((v) => ({
              ...v,
              start:
                selected !== undefined
                  ? calendarDateToTs(
                      selected,
                      config,
                      v.includeTime ? v.start : undefined,
                    )
                  : v.start,
              end: undefined,
            }));
          }}
        />
      )}
      <Separator />
      <MenuGroup>
        <MenuItemSwitch
          label="End date"
          checked={data.endDate}
          onCheckedChange={(endDate) =>
            onChange((v) => ({ ...v, end: undefined, endDate }))
          }
        />
        <DateFormatMenu
          format={config.dateFormat}
          onChange={(dateFormat) =>
            onConfigChange?.((v) => ({ ...v, dateFormat }))
          }
        />
        <MenuItemSwitch
          label="Include time"
          checked={data.includeTime}
          onCheckedChange={(includeTime) =>
            onChange((v) => ({ ...v, includeTime }))
          }
        />
        {data.includeTime && (
          <>
            <TimeFormatMenu
              format={config.timeFormat}
              onChange={(timeFormat) =>
                onConfigChange?.((v) => ({ ...v, timeFormat }))
              }
            />
            <TimezoneMenu
              currentTz={config.tz}
              onChange={(tz) => onConfigChange?.((v) => ({ ...v, tz }))}
              renderTrigger={({ gmt }) => (
                <Button variant="ghost" className="w-full justify-between">
                  Timezone
                  <MenuItemSelect>{gmt}</MenuItemSelect>
                </Button>
              )}
            />
          </>
        )}
      </MenuGroup>
      <Separator />
      <MenuGroup>
        <MenuItem
          label="Clear"
          onClick={() =>
            onChange((v) => ({ ...v, start: undefined, end: undefined }))
          }
        />
      </MenuGroup>
    </div>
  );
}
