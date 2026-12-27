"use client";

import {
  MenuGroup,
  MenuItem,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@notion-kit/ui/primitives";

export default function DocsNavigation() {
  return (
    <NavigationMenu aria-label="Documentation">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Components</NavigationMenuTrigger>
          <NavigationMenuContent>
            <MenuGroup role="presentation">
              <NavigationMenuLink
                href="/docs/components/button"
                className="block h-auto p-0"
              >
                <MenuItem role="presentation" label="Button" />
              </NavigationMenuLink>
              <NavigationMenuLink
                href="/docs/components/card"
                className="block h-auto p-0"
              >
                <MenuItem role="presentation" label="Card" />
              </NavigationMenuLink>
            </MenuGroup>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="/docs">Docs</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
