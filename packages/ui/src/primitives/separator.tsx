import { Separator as SeparatorPrimitive } from "@base-ui/react/separator";

import { cn } from "@notion-kit/cn";

function Separator({
  className,
  orientation = "horizontal",
  ...props
}: SeparatorPrimitive.Props) {
  return (
    <SeparatorPrimitive
      data-slot="separator-root"
      orientation={orientation}
      className={cn(
        "shrink-0 border-borPri",
        "data-[orientation=horizontal]:w-full data-[orientation=horizontal]:border-t",
        "data-[orientation=vertical]:self-stretch data-[orientation=vertical]:border-l",
        className,
      )}
      {...props}
    />
  );
}

export { Separator };
