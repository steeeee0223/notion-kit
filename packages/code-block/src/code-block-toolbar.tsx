import { cn } from "@notion-kit/cn";
import { useCopyToClipboard } from "@notion-kit/hooks";
import { Icon } from "@notion-kit/icons";
import {
  Button,
  ButtonGroup,
  Popover,
  PopoverContent,
  PopoverTrigger,
  toast,
  TooltipPreset,
  TooltipProvider,
} from "@notion-kit/ui/primitives";

import { CodeBlockActions } from "./code-block-actions";
import { useCodeBlock } from "./code-block-provider";

export function CodeBlockToolbar() {
  const { copy } = useCopyToClipboard({
    onSuccess: () => toast.success("Code copied to clipboard"),
  });
  const { state, store, readonly } = useCodeBlock();

  return (
    <TooltipProvider>
      <div
        data-slot="code-block-toolbar"
        className={cn(
          "absolute inset-e-1.5 top-1.5 z-10 flex h-6 items-center justify-end rounded-sm bg-popBac",
          "opacity-0 transition-opacity group-hover/code-block:opacity-100 focus-within:opacity-100",
        )}
      >
        <ButtonGroup aria-label="Code actions">
          <TooltipPreset side="top" description="Copy">
            <Button
              tabIndex={0}
              variant={null}
              size="icon-xs"
              aria-label="Copy"
              onClick={() => copy(state.code)}
            >
              <Icon.Duplicate className="size-4 fill-icoSec" />
            </Button>
          </TooltipPreset>
          {!readonly && (
            <TooltipPreset side="top" description="Caption">
              <Button
                tabIndex={0}
                variant={null}
                size="icon-xs"
                aria-label="Caption"
                onClick={() => store.enableCaption()}
              >
                <Icon.Caption className="size-4 fill-icoSec" />
              </Button>
            </TooltipPreset>
          )}
          <Popover>
            <TooltipPreset side="top" description="More">
              <PopoverTrigger
                render={
                  <Button
                    tabIndex={0}
                    variant={null}
                    size="icon-xs"
                    aria-label="More"
                  >
                    <Icon.EllipsisSmall className="size-4 fill-icoSec" />
                  </Button>
                }
              />
            </TooltipPreset>
            <PopoverContent className="w-65">
              <CodeBlockActions />
            </PopoverContent>
          </Popover>
        </ButtonGroup>
      </div>
    </TooltipProvider>
  );
}
