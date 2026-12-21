import React, { useMemo } from "react";

import { cn } from "@notion-kit/cn";

import { DateTitle } from "../date-view/date-title";
import { TimelineColumns } from "./timeline-columns";
import {
  useTimelineContext,
  useTimelineSidebarWidth,
} from "./timeline-provider";
import { TimelineSubRangeItem } from "./types";
import { useVisibleRange } from "./use-visible-range";
import { resolveColumnWidth } from "./utils";

/**
 * Precomputed range group with column-index positions,
 * used for laying out range titles in the header.
 */
interface RangeGroup {
  label: string;
  /** Global column index where this range starts */
  columnStartIndex: number;
  /** Number of sub-range columns belonging to this range */
  columnCount: number;
}

interface TimelineRangeProps {
  range: RangeGroup;
  colWidth: number;
}

function TimelineRange({ range, colWidth }: TimelineRangeProps) {
  const [sidebarWidth] = useTimelineSidebarWidth();

  return (
    <div
      data-slot="timeline-range"
      className="shrink-0"
      style={{ width: range.columnCount * colWidth }}
    >
      <DateTitle
        className="sticky px-3 pt-[13px]"
        style={{ insetInlineStart: sidebarWidth > 0 ? sidebarWidth : 40 }}
      >
        {range.label}
      </DateTitle>
    </div>
  );
}

interface TimelineSubRangeProps {
  subRanges: TimelineSubRangeItem[];
  width: number;
  startIndex: number;
}

const TimelineSubRangeRow = React.memo(function TimelineSubRangeRow({
  subRanges,
  width,
  startIndex,
}: TimelineSubRangeProps) {
  return (
    <div
      data-slot="timeline-sub-range-row"
      className="relative box-border h-8 overflow-hidden shadow-[inset_0_-1px_0_0_var(--nk-borPriTra)]"
    >
      {subRanges.map((item, i) => {
        const index = startIndex + i;
        return (
          <div
            key={index}
            data-slot="timeline-sub-range"
            className={cn(
              "absolute top-0 flex h-7 items-center justify-center text-xs text-texTer",
              item.isToday && "text-white",
            )}
            style={{ width, left: index * width }}
          >
            {item.label}
          </div>
        );
      })}
    </div>
  );
});

interface TimelineRangeHeaderProps {
  className?: string;
}

export function TimelineRangeHeader({ className }: TimelineRangeHeaderProps) {
  const timeline = useTimelineContext();
  const { ranges, subRanges } = timeline.timelineData;
  const { startIndex, endIndex } = useVisibleRange();

  const resolvedColumnWidth = resolveColumnWidth(timeline.range, timeline.zoom);
  const totalWidth = subRanges.length * resolvedColumnWidth;

  // Precompute range groups with their column-index positions
  const rangeGroups = useMemo((): RangeGroup[] => {
    let subRangeIndex = 0;
    let columnStartIndex = 0;
    const groups: RangeGroup[] = [];
    for (const [index, range] of ranges.entries()) {
      const nextRange = ranges[index + 1];
      let columnCount = 0;
      let subRange = subRanges[subRangeIndex];
      while (subRange && (!nextRange || subRange.start < nextRange.start)) {
        if (subRange.start >= range.start) columnCount++;
        subRange = subRanges[++subRangeIndex];
      }
      groups.push({ label: range.label, columnStartIndex, columnCount });
      columnStartIndex += columnCount;
    }
    return groups;
  }, [ranges, subRanges]);

  // Filter to range groups overlapping with the visible column window
  const visibleRangeGroups = useMemo(() => {
    return rangeGroups.filter((group) => {
      const groupEnd = group.columnStartIndex + group.columnCount;
      return groupEnd > startIndex && group.columnStartIndex <= endIndex;
    });
  }, [rangeGroups, startIndex, endIndex]);

  // Leading spacer width for range groups before the visible area
  const firstVisibleGroup = visibleRangeGroups[0];
  const spacerWidth = firstVisibleGroup
    ? firstVisibleGroup.columnStartIndex * resolvedColumnWidth
    : 0;

  return (
    <div
      data-slot="timeline-range-header"
      className={cn(
        "relative col-start-1 row-start-1 flex h-full flex-col",
        className,
      )}
      style={{ width: totalWidth }}
    >
      {/* Sticky header */}
      <div className="sticky top-0 z-20 h-(--timeline-header-height) w-full bg-bacPri">
        {/* Primary range row */}
        <div
          className="flex h-(--timeline-row-height)"
          style={{ width: totalWidth }}
        >
          {spacerWidth > 0 && (
            <div style={{ width: spacerWidth, flexShrink: 0 }} />
          )}
          {visibleRangeGroups.map((group) => (
            <TimelineRange
              key={`${group.label}-${group.columnStartIndex}`}
              range={group}
              colWidth={resolvedColumnWidth}
            />
          ))}
        </div>
        {/* Sub-range row */}
        <TimelineSubRangeRow
          subRanges={subRanges.slice(startIndex, endIndex + 1)}
          startIndex={startIndex}
          width={resolvedColumnWidth}
        />
      </div>
      {/* Columns — placed absolutely to fill the remaining height */}
      <TimelineColumns
        isColumnSecondary={(index) => index % 2 === 1}
        className="absolute inset-x-0 top-(--timeline-header-height) bottom-0 flex-1"
      />
    </div>
  );
}
