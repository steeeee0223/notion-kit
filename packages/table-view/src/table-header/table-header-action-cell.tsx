"use client";

import React from "react";

import { cn } from "@notion-kit/cn";
import { Button } from "@notion-kit/ui/primitives";

interface TableHeaderActionCellProps extends React.ComponentProps<
  typeof Button
> {
  icon: React.ReactNode;
}

export function TableHeaderActionCell({
  icon,
  className,
  ...props
}: TableHeaderActionCellProps) {
  return (
    <Button
      tabIndex={0}
      id="notion-table-view-add-column"
      variant={null}
      size={null}
      className={cn("flex w-8 justify-normal rounded-none", className)}
      {...props}
    >
      <div className="flex h-full w-8 items-center justify-center [&_svg]:fill-icoTer">
        {icon}
      </div>
    </Button>
  );
}
