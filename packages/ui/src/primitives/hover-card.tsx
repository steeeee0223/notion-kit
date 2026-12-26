import { PreviewCard } from "@base-ui/react/preview-card";

import { cn } from "@notion-kit/cn";

import { popup, positioner } from "./design";

const HoverCard = PreviewCard.Root;
const HoverCardTrigger = PreviewCard.Trigger;

type HoverCardContentProps = PreviewCard.Popup.Props &
  Pick<
    PreviewCard.Positioner.Props,
    "side" | "sideOffset" | "align" | "alignOffset"
  > & {
    container?: PreviewCard.Portal.Props["container"];
  };

function HoverCardContent({
  container,
  side,
  sideOffset = 4,
  align,
  alignOffset,
  className,
  ...props
}: HoverCardContentProps) {
  return (
    <PreviewCard.Portal container={container}>
      <PreviewCard.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        className={positioner()}
      >
        <PreviewCard.Popup
          data-slot="hover-card-content"
          className={cn(
            popup({ type: "popover" }),
            "max-w-(--available-width) p-3 text-sm",
            className,
          )}
          {...props}
        />
      </PreviewCard.Positioner>
    </PreviewCard.Portal>
  );
}

export { HoverCard, HoverCardTrigger, HoverCardContent };
