"use client";

import { Icon } from "@notion-kit/icons";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
  MenuItemCheck,
  MenuItemShortcut,
} from "@notion-kit/ui/primitives";

export default function PageMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button />}>
        Page actions
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52">
        <DropdownMenuGroup>
          <DropdownMenuItem label="Duplicate" icon={<Icon.Duplicate />}>
            <MenuItemShortcut>⌘D</MenuItemShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem label="Favorite" icon={<Icon.Star />}>
            <MenuItemCheck />
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
