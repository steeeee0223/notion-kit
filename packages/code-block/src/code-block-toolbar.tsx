import { cn } from "@notion-kit/cn";
import { useCopyToClipboard } from "@notion-kit/hooks";
import { Icon } from "@notion-kit/icons";
import {
  Button,
  ButtonGroup,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuFilter,
  DropdownMenuTrigger,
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
      <ButtonGroup
        aria-label="Code actions"
        data-slot="code-block-toolbar"
        className={cn(
          "absolute inset-e-1.5 top-1.5 z-10",
          "opacity-0 transition-opacity group-hover/code-block:opacity-100 focus-within:opacity-100",
        )}
      >
        <TooltipPreset side="top" description="Copy">
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Copy"
            onClick={() => copy(state.code)}
          >
            <Icon.Duplicate />
          </Button>
        </TooltipPreset>
        {!readonly && (
          <TooltipPreset side="top" description="Caption">
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Caption"
              onClick={() => store.enableCaption()}
            >
              <Icon.Caption />
            </Button>
          </TooltipPreset>
        )}
        <DropdownMenuFilter autoHighlight="always">
          <DropdownMenu>
            <TooltipPreset side="top" description="More">
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" size="icon-xs" aria-label="More">
                    <Icon.EllipsisSmall />
                  </Button>
                }
              />
            </TooltipPreset>
            <DropdownMenuContent className="w-65">
              <CodeBlockActions />
            </DropdownMenuContent>
          </DropdownMenu>
        </DropdownMenuFilter>
      </ButtonGroup>
    </TooltipProvider>
  );
}
