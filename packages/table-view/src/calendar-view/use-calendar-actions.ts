import { useCallback } from "react";

import type {
  CalendarEventChange,
  CalendarEventValue,
} from "@notion-kit/ui/calendar";

import { useAddRowAndOpen } from "@/common/use-add-row-and-open";
import { useTableViewCtx } from "@/table-contexts";

import {
  calendarValueToDate,
  createCalendarCellUpdater,
} from "./calendar-adapter";

export function useCalendarActions({
  propertyId,
  timeZone,
  locked,
}: {
  propertyId: string;
  timeZone: string;
  locked: boolean;
}) {
  const { table } = useTableViewCtx();
  const addRowAndOpen = useAddRowAndOpen();

  const onCreate = useCallback(
    (value: CalendarEventValue) => {
      if (locked) return;
      addRowAndOpen({ [propertyId]: calendarValueToDate(value, timeZone) });
    },
    [addRowAndOpen, locked, propertyId, timeZone],
  );

  const onEventChange = useCallback(
    (change: CalendarEventChange) => {
      if (locked || !table.options.data.some((row) => row.id === change.id))
        return;
      table.updateCell(
        change.id,
        propertyId,
        createCalendarCellUpdater(change, timeZone),
      );
    },
    [locked, propertyId, table, timeZone],
  );

  return { onCreate, onEventChange };
}
