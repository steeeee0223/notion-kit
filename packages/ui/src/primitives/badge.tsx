import * as React from "react";

import { cn, cva, type VariantProps } from "@notion-kit/cn";

const badgeVariants = cva(
  "inline-flex items-center rounded-sm border transition-colors focus:ring-2 focus:ring-borPriTra focus:ring-offset-2 focus:outline-hidden",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-bacAccPri text-white hover:bg-bacAccPri/80",
        gray: "border-transparent bg-[#cecdca]/50 text-texSec dark:bg-bacSecTra",
        blue: "border-none bg-bluBacAccPri/10 text-bluTexAccPri",
        orange: "border-none bg-[#f6c05042] font-normal text-oraTexAccPri",
        tag: "truncate border-none bg-[#cecdca]/50 text-texPri",
      },
      size: {
        md: "px-2.5 py-0.5 text-xs font-semibold",
        sm: "px-1.5 text-[9px]/none font-medium",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  },
);

export interface BadgeProps
  extends React.ComponentProps<"div">, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return (
    <div
      data-slot="badge"
      className={cn(badgeVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
