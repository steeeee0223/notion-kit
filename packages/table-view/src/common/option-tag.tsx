import type React from "react";

import { cn } from "@notion-kit/cn";
import { Badge } from "@notion-kit/ui/primitives";
import { COLOR, type Color } from "@notion-kit/utils";

const colors = Object.keys(COLOR) as Color[];

export function getReferenceTagColor(name: string): Color {
  return colors[(name.codePointAt(0) ?? 0) % colors.length] ?? "default";
}

interface OptionTagProps extends Omit<
  React.ComponentProps<typeof Badge>,
  "children" | "color"
> {
  name: string;
  color: Color;
}

export function OptionTag({
  name,
  color,
  className,
  style,
  ...props
}: OptionTagProps) {
  return (
    <Badge
      {...props}
      variant="tag"
      size="sm"
      className={cn("h-5 max-w-full min-w-0 shrink-0 text-sm/5", className)}
      style={{ backgroundColor: COLOR[color].rgba, ...style }}
    >
      <span className="truncate">{name}</span>
    </Badge>
  );
}
