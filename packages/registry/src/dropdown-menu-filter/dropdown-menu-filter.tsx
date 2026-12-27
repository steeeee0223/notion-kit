import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuEmpty,
  DropdownMenuFilter,
  DropdownMenuFilterHeader,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuList,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@notion-kit/ui/primitives";

export default function Demo() {
  return (
    <DropdownMenuFilter>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button size="md">Open</Button>} />
        <DropdownMenuContent className="w-56">
          <DropdownMenuFilterHeader
            aria-label="Search actions"
            placeholder="Search actions..."
          />
          <DropdownMenuEmpty>No matches found.</DropdownMenuEmpty>
          <DropdownMenuList>
            <DropdownMenuGroup>
              <DropdownMenuLabel title="My Account" />
              <DropdownMenuItem label="Profile">
                <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem label="Billing">
                <DropdownMenuShortcut>⌘B</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem label="Settings">
                <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem label="Keyboard shortcuts">
                <DropdownMenuShortcut>⌘K</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel title="Team" />
              <DropdownMenuSub>
                <DropdownMenuSubTrigger label="Invite users" />
                <DropdownMenuContent sideOffset={-4}>
                  <DropdownMenuGroup>
                    <DropdownMenuItem label="Email" />
                    <DropdownMenuItem label="Message" />
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem label="More..." />
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenuSub>
              <DropdownMenuItem label="New Team">
                <DropdownMenuShortcut>⌘+T</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel title="Resources" />
              <DropdownMenuItem label="GitHub" />
              <DropdownMenuItem label="Support" />
              <DropdownMenuItem label="API" disabled />
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem variant="warning" label="Log out">
                <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuList>
        </DropdownMenuContent>
      </DropdownMenu>
    </DropdownMenuFilter>
  );
}
