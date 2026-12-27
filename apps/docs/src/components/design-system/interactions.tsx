import { useRef, useState } from "react";

import { cn } from "@notion-kit/cn";
import { Icon } from "@notion-kit/icons";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
  typography,
} from "@notion-kit/ui/primitives";

export function ToolbarPreview() {
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  const [underline, setUnderline] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <Toolbar
        aria-label="Text formatting"
        className="self-start rounded-lg bg-popBac p-1 shadow-out-lg"
      >
        <ToolbarGroup aria-label="Text style">
          <ToolbarButton
            aria-label="Bold"
            aria-pressed={bold}
            onClick={() => setBold(!bold)}
          >
            <strong>B</strong>
          </ToolbarButton>
          <ToolbarButton
            aria-label="Italic"
            aria-pressed={italic}
            onClick={() => setItalic(!italic)}
          >
            <em>I</em>
          </ToolbarButton>
          <ToolbarButton
            aria-label="Underline"
            aria-pressed={underline}
            onClick={() => setUnderline(!underline)}
          >
            <u>U</u>
          </ToolbarButton>
        </ToolbarGroup>
        <ToolbarSeparator />
        <ToolbarButton
          variant="soft:red"
          onClick={() => {
            setBold(false);
            setItalic(false);
            setUnderline(false);
          }}
        >
          Clear formatting
        </ToolbarButton>
      </Toolbar>
      <p
        className={cn(
          typography("body"),
          bold && "font-bold",
          italic && "italic",
          underline && "underline",
        )}
      >
        The next release is ready for review.
      </p>
    </div>
  );
}

export function AlertDialogPreview() {
  const [deleted, setDeleted] = useState(false);
  const cancel = useRef<HTMLButtonElement>(null);
  return (
    <>
      {deleted ? (
        <Button onClick={() => setDeleted(false)}>Restore demo</Button>
      ) : (
        <AlertDialog>
          <AlertDialogTrigger render={<Button variant="soft:red" />}>
            <Icon.Trash />
            Delete draft
          </AlertDialogTrigger>
          <AlertDialogContent initialFocus={cancel}>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this draft?</AlertDialogTitle>
              <AlertDialogDescription>
                This draft will be permanently deleted.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogAction
                render={<Button variant="solid:red" className="w-full" />}
                onClick={() => setDeleted(true)}
              >
                Delete
              </AlertDialogAction>
              <AlertDialogCancel ref={cancel}>Cancel</AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </>
  );
}

export function CollapsiblePreview() {
  return (
    <Collapsible>
      <CollapsibleTrigger className="group">
        <Icon.Chevron
          side="right"
          className="transition-transform group-aria-expanded:rotate-90"
        />
        Release checklist
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="flex flex-col gap-2 py-2 pl-8">
          <span>Review accessibility changes</span>
          <Collapsible>
            <CollapsibleTrigger className="group">
              <Icon.Chevron
                side="right"
                className="transition-transform group-aria-expanded:rotate-90"
              />
              Publish documentation
            </CollapsibleTrigger>
            <CollapsibleContent>
              <p className="py-2 pl-8">
                Check the examples in light and dark mode.
              </p>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function HoverCardPreview() {
  return (
    <p>
      Review the{" "}
      <HoverCard>
        <HoverCardTrigger
          href="/design-system/color-palette"
          className="underline decoration-borPri underline-offset-4"
        >
          color palette
        </HoverCardTrigger>
        <HoverCardContent>
          <div className="flex flex-col gap-2">
            <strong>Color palette</strong>
            <div className="flex gap-1" aria-hidden>
              <span className="h-8 flex-1 rounded-sm bg-bluBacAccPri" />
              <span className="h-8 flex-1 rounded-sm bg-redBacAccPri" />
              <span className="h-8 flex-1 rounded-sm bg-bacAccPri" />
            </div>
            <span className="text-texSec">
              Semantic colors for text, backgrounds and borders.
            </span>
          </div>
        </HoverCardContent>
      </HoverCard>{" "}
      before publishing.
    </p>
  );
}
