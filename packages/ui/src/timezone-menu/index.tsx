import React from "react";
import { tzOffset } from "@date-fns/tz";

import { cn } from "@notion-kit/cn";

import {
  MenuItem,
  Select,
  SelectContent,
  SelectEmpty,
  SelectFilter,
  SelectFilterHeader,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectList,
  SelectTrigger,
} from "@/primitives";

interface TimezoneMenuProps extends React.PropsWithChildren {
  className?: string;
  /**
   * @prop timezone
   * @example Asia/Taipei
   */
  currentTz?: string;
  onChange: (tz: string) => void;
  renderTrigger: (props: { tz: string; gmt: string }) => React.ReactElement;
}

export function TimezoneMenu({
  className,
  currentTz,
  onChange,
  renderTrigger,
}: TimezoneMenuProps) {
  const defaultTz =
    currentTz ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const timezones = React.useMemo(() => Intl.supportedValuesOf("timeZone"), []);
  const timezoneGroups = React.useMemo(
    () => [
      { label: "Current timezone", items: [defaultTz] },
      {
        label: "Select a timezone",
        items: timezones.filter((tz) => tz !== defaultTz),
      },
    ],
    [defaultTz, timezones],
  );

  const trigger = renderTrigger({ tz: defaultTz, gmt: getGmtStr(defaultTz) });

  return (
    <SelectFilter autoHighlight="always">
      <Select
        value={defaultTz}
        onValueChange={(tz) => {
          if (tz !== null) onChange(tz);
        }}
      >
        <SelectTrigger
          aria-label="Timezone"
          nativeButton={trigger.type !== MenuItem}
          render={trigger}
        />
        <SelectContent className={cn("w-[342px]", className)}>
          <SelectFilterHeader
            aria-label="Search timezones"
            placeholder="Search cities, timezones..."
          />
          <SelectEmpty>No timezones found.</SelectEmpty>
          <SelectList>
            {timezoneGroups.map((group) => (
              <SelectGroup key={group.label}>
                <SelectLabel title={group.label} />
                {group.items.map((tz) => (
                  <SelectItem
                    key={tz}
                    value={tz}
                    label={tz.replaceAll("_", " ")}
                    desc={getGmtStr(tz)}
                  />
                ))}
              </SelectGroup>
            ))}
          </SelectList>
        </SelectContent>
      </Select>
    </SelectFilter>
  );
}

function getGmtStr(tz: string): string {
  const num = Math.round(tzOffset(tz, new Date()) / 60);
  return num === 0 ? "GMT" : `GMT${num > 0 ? "+" : ""}${num}:00`;
}
