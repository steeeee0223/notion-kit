import { useMemo } from "react";

import { cn } from "@notion-kit/cn";
import { Icon } from "@notion-kit/icons";

import {
  Button,
  composeRefs,
  TooltipDescription,
  TooltipPreset,
} from "@/primitives";

import { useSidebar } from "./sidebar-provider";
import { useSidebarResize } from "./use-sidebar-resize";

interface SidebarRailProps extends React.ComponentProps<"div"> {
  //* For sidebar resizing
  enableDrag?: boolean;
}

function SidebarRail({
  ref,
  className,
  enableDrag = true,
  ...props
}: SidebarRailProps) {
  const { config, toggleSidebar, setWidth, state, width, setIsDraggingRail } =
    useSidebar();

  const { dragRef, handleMouseDown } = useSidebarResize({
    enableDrag,
    setIsDraggingRail,
    onResize: setWidth,
    onToggle: toggleSidebar,
    currentWidth: width,
    isCollapsed: state === "collapsed",
    minResizeWidth: config.minWidth,
    maxResizeWidth: config.maxWidth,
    cookieName: config.cookieName.width,
    cookieMaxAge: config.cookieMaxAge,
  });

  //* Merge external ref with our dragRef
  const combinedRef = useMemo(
    () => composeRefs(...(ref ? [ref, dragRef] : [dragRef])),
    [ref, dragRef],
  );

  return (
    <div
      role="button"
      data-slot="sidebar-rail"
      aria-label="Toggle Sidebar"
      tabIndex={-1}
      className={cn(
        "absolute top-0 right-0 h-full w-0.5 cursor-ew-resize bg-bacTerTra opacity-0 transition group-hover:opacity-100",
        className,
      )}
      //* For sidebar resizing
      ref={combinedRef}
      onMouseDown={handleMouseDown}
      {...props}
    />
  );
}

function SidebarClose({
  className,
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { config, isMobile, toggleSidebar } = useSidebar();

  return (
    <TooltipPreset
      description={
        <>
          <TooltipDescription text="Close sidebar" />
          <TooltipDescription type="secondary" text={`⌘${config.shortcut}`} />
        </>
      }
    >
      <Button
        data-slot="sidebar-close"
        variant="ghost"
        size="icon-xs"
        aria-label="Close sidebar"
        onClick={(e) => {
          onClick?.(e);
          toggleSidebar();
        }}
        className={cn(
          "absolute top-3.5 right-3 opacity-0 transition group-hover:opacity-100",
          isMobile && "opacity-100",
          className,
        )}
        {...props}
      >
        <Icon.ArrowChevronDoubleBackward className="fill-current" />
      </Button>
    </TooltipPreset>
  );
}

function SidebarOpen({
  className,
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { config, toggleSidebar } = useSidebar();

  return (
    <TooltipPreset
      description={
        <>
          <TooltipDescription text="Open sidebar" />
          <TooltipDescription type="secondary" text={`⌘${config.shortcut}`} />
        </>
      }
      side="right"
      align="start"
    >
      <Button
        variant="ghost"
        size="icon-xs"
        onClick={(e) => {
          onClick?.(e);
          toggleSidebar();
        }}
        aria-label="Open sidebar"
        className={cn("transition", className)}
        {...props}
      >
        <Icon.Menu className="fill-current" />
      </Button>
    </TooltipPreset>
  );
}

export { SidebarRail, SidebarClose, SidebarOpen };
