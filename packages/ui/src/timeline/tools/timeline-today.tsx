import { useMemo } from "react";
import { formatDate } from "date-fns";

import { Button, TooltipPreset } from "@/primitives";

import { useTimelineContext } from "../timeline-provider";
import { getOffset } from "../utils";

export function TimelineToday() {
  const date = useMemo(() => new Date(), []);
  const label = formatDate(date, "dd");
  const description = formatDate(date, "EEEE, MMM dd, yyyy");

  const timeline = useTimelineContext();
  const pixelOffset = useMemo(
    () => getOffset(date, timeline),
    [date, timeline],
  );

  return (
    <div
      data-slot="timeline-today"
      className="pointer-events-none absolute top-10 left-0 z-20 flex h-full flex-col items-center justify-center overflow-visible select-none"
      style={{
        width: 0,
        transform: `translateX(${pixelOffset}px)`,
      }}
    >
      <TooltipPreset side="top" description={description}>
        <Button
          variant="solid"
          color="red"
          size="icon-xs"
          className="pointer-events-auto sticky top-10 size-[22px] rounded-full text-xs"
        >
          {label}
        </Button>
      </TooltipPreset>
      <div className="sticky top-16 size-1.5 rounded-full bg-redBacAccPri" />
      <div className="h-full w-px bg-redBacAccPri" />
    </div>
  );
}
