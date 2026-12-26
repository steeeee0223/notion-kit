import { NavigationMenu as Primitive } from "@base-ui/react/navigation-menu";

import { cn } from "@notion-kit/cn";
import { Icon } from "@notion-kit/icons";

import { popup, positioner } from "./design";
import { buttonVariants } from "./variants";

const NavigationMenuItem = Primitive.Item;

function NavigationMenu({ children, ...props }: Primitive.Root.Props) {
  return (
    <Primitive.Root data-slot="navigation-menu" {...props}>
      {children}
      <NavigationMenuViewport />
    </Primitive.Root>
  );
}

function NavigationMenuList({ className, ...props }: Primitive.List.Props) {
  return (
    <Primitive.List
      data-slot="navigation-menu-list"
      className={cn(
        "flex items-center gap-1 data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    />
  );
}

function NavigationMenuTrigger({
  className,
  children,
  ...props
}: Primitive.Trigger.Props) {
  return (
    <Primitive.Trigger
      data-slot="navigation-menu-trigger"
      className={cn(
        buttonVariants({ variant: "ghost:primary" }),
        "data-popup-open:bg-butHovBac",
        className,
      )}
      {...props}
    >
      {children}
      <Primitive.Icon className="transition-transform data-popup-open:rotate-180">
        <Icon.Chevron side="down" aria-hidden />
      </Primitive.Icon>
    </Primitive.Trigger>
  );
}

function NavigationMenuLink({ className, ...props }: Primitive.Link.Props) {
  return (
    <Primitive.Link
      data-slot="navigation-menu-link"
      className={cn(
        buttonVariants({ variant: "ghost:primary" }),
        "data-active:bg-bacTerTra data-active:font-medium",
        className,
      )}
      {...props}
    />
  );
}

function NavigationMenuContent({
  className,
  ...props
}: Primitive.Content.Props) {
  return (
    <Primitive.Content
      data-slot="navigation-menu-content"
      className={cn(
        "grid w-64 max-w-(--available-width) gap-1 p-1 text-sm",
        className,
      )}
      {...props}
    />
  );
}

function NavigationMenuViewport() {
  return (
    <Primitive.Portal>
      <Primitive.Positioner
        sideOffset={4}
        className={cn(
          positioner(),
          "h-(--positioner-height) w-(--positioner-width) max-w-(--available-width)",
        )}
      >
        <Primitive.Popup
          className={cn(
            popup({ type: "popover" }),
            "h-(--popup-height) max-h-(--available-height) w-(--popup-width) transition-[width,height] motion-reduce:transition-none",
          )}
        >
          <Primitive.Viewport className="relative size-full overflow-auto" />
        </Primitive.Popup>
      </Primitive.Positioner>
    </Primitive.Portal>
  );
}

export {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
};
