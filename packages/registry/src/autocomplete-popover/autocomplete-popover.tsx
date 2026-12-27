"use client";

import { Icon } from "@notion-kit/icons";
import {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteFilterHeader,
  AutocompleteGroup,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompleteList,
  Button,
  MenuItemAction,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@notion-kit/ui/primitives";

const PAGES = ["Project plan", "Release notes", "Design system"];
const ACTIONS = ["Invite members", "Archive page", "Export workspace"];

const GROUPS = [
  {
    label: "Pages",
    items: PAGES,
    icon: <Icon.Newspaper className="size-4 fill-icoPri" />,
  },
  {
    label: "Actions",
    items: ACTIONS,
    icon: <Icon.Lightning className="size-4 fill-icoPri" />,
  },
];

export default function AutocompletePopover() {
  return (
    <Popover defaultOpen>
      <PopoverTrigger
        render={
          <Button variant="ghost" size="sm">
            Open menu
          </Button>
        }
      />
      <PopoverContent>
        <Autocomplete
          items={GROUPS}
          open
          autoHighlight="always"
          openOnInputClick
        >
          <AutocompleteFilterHeader
            aria-label="Search workspace"
            placeholder="Search workspace..."
          />
          <AutocompleteContent variant="inline">
            <AutocompleteEmpty>No matches found.</AutocompleteEmpty>
            <AutocompleteList>
              {(group: (typeof GROUPS)[number]) => (
                <AutocompleteGroup key={group.label} items={group.items}>
                  <AutocompleteLabel title={group.label} />
                  <AutocompleteCollection>
                    {(item: string) => (
                      <AutocompleteItem
                        key={item}
                        value={item}
                        label={item}
                        icon={group.icon}
                      >
                        <MenuItemAction className="text-xs text-texTer">
                          {group.label.slice(0, -1)}
                        </MenuItemAction>
                      </AutocompleteItem>
                    )}
                  </AutocompleteCollection>
                </AutocompleteGroup>
              )}
            </AutocompleteList>
          </AutocompleteContent>
        </Autocomplete>
      </PopoverContent>
    </Popover>
  );
}
