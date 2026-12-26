import { useRef, useState } from "react";

import { cn } from "@notion-kit/cn";
import { Icon } from "@notion-kit/icons";
import { PageBreadcrumb } from "@notion-kit/ui/navbar/presets";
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
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
  typography,
} from "@notion-kit/ui/primitives";

const parents = [
  { id: "workspace", title: "Workspace", href: "/docs" },
  { id: "design", title: "Design system", href: "/design-system" },
  {
    id: "palette",
    title: "Color palette",
    href: "/design-system/color-palette",
  },
  { id: "button", title: "Button", href: "/design-system/button" },
];

export function BreadcrumbPreview() {
  const [page, setPage] = useState({
    id: "interactions",
    title: "Interactions",
  });
  const [compact, setCompact] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="outline:secondary"
        className="self-start"
        aria-pressed={compact}
        onClick={() => setCompact(!compact)}
      >
        {compact ? "Wide layout" : "Narrow layout"}
      </Button>
      <div className="w-full rounded-md border border-borPriTra p-2">
        <PageBreadcrumb
          className={compact ? "max-w-64" : undefined}
          ancestors={parents}
          page={page}
          onUpdate={(update) =>
            setPage((current) => ({ ...current, ...update }))
          }
        />
      </div>
    </div>
  );
}

export function NavigationPreview() {
  return (
    <NavigationMenu aria-label="Design system">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Foundations</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="/design-system">
              Typography
            </NavigationMenuLink>
            <NavigationMenuLink href="/design-system/color-palette">
              Color palette
            </NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Controls</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="/design-system/button">
              Button
            </NavigationMenuLink>
            <NavigationMenuLink
              active
              href="/design-system/interactions"
              closeOnClick
            >
              Interactions
            </NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="/docs">Docs</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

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
    <div className="flex items-center justify-between gap-3">
      <span>{deleted ? "Draft deleted" : "Release notes draft"}</span>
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
                Release notes draft will be permanently deleted.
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
    </div>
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
