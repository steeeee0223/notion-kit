import { cn } from "@notion-kit/cn";

import { Separator } from "./separator";

function ButtonGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="group"
      data-slot="button-group"
      className={cn(
        "inline-flex w-fit items-stretch rounded-sm has-[>[data-variant=ghost]]:bg-popBac",
        "[&>button]:shrink-0 [&>button:focus-visible]:relative [&>button:focus-visible]:z-10",
        "[&>button:not(:first-child)]:rounded-s-none [&>button:not(:last-child)]:rounded-e-none",
        "[&>.border+.border]:-ms-px",
        className,
      )}
      {...props}
    />
  );
}

function ButtonGroupSeparator() {
  return (
    <Separator
      orientation="vertical"
      className={cn(
        "border-borPriTra",
        "[[data-variant=ghost]+&]:hidden",
        "[[data-variant=solid]+&]:border-bluTexInvSec",
        "[[data-variant=solid][data-color=red]+&]:border-redTexInvSec",
      )}
    />
  );
}

export { ButtonGroup, ButtonGroupSeparator };
