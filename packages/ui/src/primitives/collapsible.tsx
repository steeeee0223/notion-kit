import { Collapsible as Primitive } from "@base-ui/react/collapsible";

import { cn } from "@notion-kit/cn";

import { Button } from "./button";

const Collapsible = Primitive.Root;

function CollapsibleTrigger(props: Primitive.Trigger.Props) {
  return (
    <Primitive.Trigger
      data-slot="collapsible-trigger"
      render={<Button variant="ghost:primary" />}
      {...props}
    />
  );
}

function CollapsibleContent({ className, ...props }: Primitive.Panel.Props) {
  return (
    <Primitive.Panel
      data-slot="collapsible-content"
      className={cn(
        "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-150 data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
