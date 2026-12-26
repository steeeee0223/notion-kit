import { Icon } from "@notion-kit/icons";
import { PageBreadcrumb } from "@notion-kit/ui/navbar/presets";
import {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  Button,
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  inputVariants,
  MenuGroup,
  MenuItem,
  MenuItemCheck,
  MenuItemSelect,
  MenuItemShortcut,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@notion-kit/ui/primitives";

const workspace = {
  id: "workspace",
  title: "Workspace",
  href: "/docs",
  icon: { type: "emoji", src: "🌇" } as const,
  groupTitle: "Private",
  siblings: [
    {
      id: "budget",
      title: "Budget tracker",
      icon: { type: "emoji", src: "📊" } as const,
      children: [{ id: "monthly", title: "Monthly budget" }],
    },
    {
      id: "deposit",
      title: "Deposit",
      icon: { type: "emoji", src: "💵" } as const,
    },
    {
      id: "research",
      title: "Research",
      children: [{ id: "notes", title: "Notes" }],
    },
    {
      id: "travel",
      title: "Travel",
      children: [
        { id: "winter", title: "Winter trip" },
        { id: "summer", title: "Summer trip" },
      ],
    },
    { id: "books", title: "Reading list" },
    { id: "projects", title: "Projects" },
    { id: "archive", title: "Archive" },
    { id: "tasks", title: "Tasks" },
  ],
};
const design = {
  id: "design",
  title: "Design system",
  href: "/design-system",
  icon: { type: "emoji", src: "☕" } as const,
  children: [{ id: "type", title: "Typography", href: "/design-system" }],
  siblings: [
    {
      id: "languages",
      title: "Languages",
      icon: { type: "emoji", src: "🚩" } as const,
      children: [{ id: "english", title: "English" }],
    },
    {
      id: "focus",
      title: "Deep work",
      icon: { type: "emoji", src: "📘" } as const,
    },
    {
      id: "thinking",
      title: "Thinking in systems",
      icon: { type: "emoji", src: "📘" } as const,
    },
    { id: "journal", title: "Journal" },
  ],
};
const ideas = {
  id: "ideas",
  title: "Ideas",
  groupTitle: "Other pages in Design system",
  siblings: [
    {
      id: "palette",
      title: "Color palette",
      href: "/design-system/color-palette",
    },
    { id: "button", title: "Button", href: "/design-system/button" },
    {
      id: "interactions",
      title: "Interactions",
      href: "/design-system/interactions",
    },
  ],
};

function BreadcrumbPreview() {
  return (
    <div className="flex w-full flex-col gap-4">
      <PageBreadcrumb
        aria-label="Three levels"
        ancestors={[workspace, design]}
        page={{ id: "button", title: "Button" }}
      />
      <PageBreadcrumb
        aria-label="Four levels"
        ancestors={[workspace, design, ideas]}
        page={{ id: "menu", title: "Menu" }}
      />
    </div>
  );
}

function NavigationPreview() {
  return (
    <NavigationMenu aria-label="Design system">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Foundations</NavigationMenuTrigger>
          <NavigationMenuContent>
            <MenuGroup role="presentation">
              <NavigationMenuLink
                href="/design-system"
                className="block h-auto p-0"
              >
                <MenuItem role="presentation" label="Typography" />
              </NavigationMenuLink>
              <NavigationMenuLink
                href="/design-system/color-palette"
                className="block h-auto p-0"
              >
                <MenuItem role="presentation" label="Color palette" />
              </NavigationMenuLink>
            </MenuGroup>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Controls</NavigationMenuTrigger>
          <NavigationMenuContent>
            <MenuGroup role="presentation">
              <NavigationMenuLink
                href="/design-system/button"
                className="block h-auto p-0"
              >
                <MenuItem role="presentation" label="Button" />
              </NavigationMenuLink>
              <NavigationMenuLink
                href="/design-system/menu"
                className="block h-auto p-0"
              >
                <MenuItem role="presentation" label="Menu" />
              </NavigationMenuLink>
              <NavigationMenuLink
                href="/design-system/interactions"
                className="block h-auto p-0"
              >
                <MenuItem role="presentation" label="Interactions" />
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

const pages = ["Roadmap", "Release notes", "Research", "Team handbook"];
const statuses = [
  { value: "planned", label: "Planned" },
  { value: "active", label: "In progress" },
  { value: "done", label: "Done" },
];

const variants = [
  ["default", "Rename", Icon.Compose],
  ["secondary", "Copy link", Icon.Link],
  ["sidebar", "Roadmap", Icon.Star],
  ["warning", "Move to trash", Icon.Trash],
  ["error", "Delete forever", Icon.Trash],
] as const;

const layout =
  "rounded-xl border border-borPriTra bg-bacPri p-4 text-sm text-texPri [&_h3]:text-base [&_h3]:font-semibold";

export function MenuItemPreview() {
  return (
    <div className={layout}>
      <h3>Variants</h3>
      <Table className="mt-3 min-w-130 table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className="w-24">Variant</TableHead>
            <TableHead>Rest</TableHead>
            <TableHead>Highlighted</TableHead>
            <TableHead>Disabled</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {variants.map(([variant, label, Glyph]) => (
            <TableRow key={variant}>
              <TableHead className="font-mono" scope="row">
                {variant}
              </TableHead>
              <TableCell>
                <MenuItem
                  role="presentation"
                  variant={variant}
                  label={label}
                  icon={<Glyph />}
                />
              </TableCell>
              <TableCell>
                <MenuItem
                  role="presentation"
                  variant={variant}
                  label={label}
                  icon={<Glyph />}
                  data-highlighted
                />
              </TableCell>
              <TableCell>
                <MenuItem
                  role="presentation"
                  variant={variant}
                  label={label}
                  icon={<Glyph />}
                  data-disabled
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <h3 className="mt-5">Item details</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <MenuItem role="presentation" icon={<Icon.Compose />} label="Rename">
          <MenuItemShortcut>⌘R</MenuItemShortcut>
        </MenuItem>
        <MenuItem role="presentation" icon={<Icon.Star />} label="Favorites">
          <MenuItemCheck />
        </MenuItem>
        <MenuItem
          role="presentation"
          icon={<Icon.Link />}
          label="Share"
          desc="Anyone with the link can view"
        >
          <MenuItemSelect />
        </MenuItem>
      </div>
    </div>
  );
}

function ActionMenus() {
  return (
    <>
      <section>
        <h3>Context Menu</h3>
        <ContextMenu>
          <ContextMenuTrigger className="flex h-9 w-full max-w-60 items-center gap-2 rounded-md bg-bacSecTra px-3">
            Roadmap
          </ContextMenuTrigger>
          <ContextMenuContent className="w-56">
            <ContextMenuGroup>
              <ContextMenuItem icon={<Icon.Star />} label="Add to favorites" />
              <ContextMenuItem icon={<Icon.Duplicate />} label="Duplicate" />
            </ContextMenuGroup>
          </ContextMenuContent>
        </ContextMenu>
        <p className="text-xs text-texSec">
          Right-click Roadmap to open the menu.
        </p>
      </section>
      <section>
        <h3>Dropdown Menu</h3>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                className="w-full max-w-48 justify-between"
                aria-label="Page actions"
              />
            }
          >
            Page actions <Icon.Chevron side="down" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuGroup>
              <DropdownMenuItem icon={<Icon.Star />} label="Add to favorites" />
              <DropdownMenuItem icon={<Icon.Duplicate />} label="Duplicate">
                <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </section>
    </>
  );
}

function SearchMenus() {
  return (
    <>
      <section>
        <h3>Combobox</h3>
        <div className="w-full max-w-60">
          <Combobox items={pages} openOnInputClick>
            <ComboboxInput
              className={inputVariants()}
              aria-label="Choose a page"
              placeholder="Choose a page"
            />
            <ComboboxContent>
              <ComboboxEmpty>No pages found</ComboboxEmpty>
              <ComboboxList>
                <ComboboxGroup>
                  <ComboboxCollection>
                    {(page: string) => (
                      <ComboboxItem
                        key={page}
                        value={page}
                        label={page}
                        icon={<Icon.Link />}
                      />
                    )}
                  </ComboboxCollection>
                </ComboboxGroup>
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>
      </section>
      <section>
        <h3>Autocomplete</h3>
        <div className="w-full max-w-60">
          <Autocomplete items={pages} openOnInputClick>
            <AutocompleteInput
              aria-label="Search pages"
              placeholder="Search pages"
            />
            <AutocompleteContent>
              <AutocompleteEmpty>No pages found</AutocompleteEmpty>
              <AutocompleteList>
                <AutocompleteGroup>
                  <AutocompleteCollection>
                    {(page: string) => (
                      <AutocompleteItem
                        key={page}
                        value={page}
                        label={page}
                        icon={<Icon.Link />}
                      />
                    )}
                  </AutocompleteCollection>
                </AutocompleteGroup>
              </AutocompleteList>
            </AutocompleteContent>
          </Autocomplete>
        </div>
      </section>
    </>
  );
}

function SelectPreview() {
  return (
    <Select items={statuses} defaultValue="active">
      <SelectTrigger className="max-w-48" aria-label="Status">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {statuses.map((status) => (
            <SelectItem
              key={status.value}
              value={status.value}
              label={status.label}
            />
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

export function MenuExamples() {
  return (
    <div
      className={layout}
      onClickCapture={(event) => {
        // Preview links should keep the visitor on the design system page.
        if (event.target instanceof Element && event.target.closest("a")) {
          event.preventDefault();
        }
      }}
    >
      <div className="grid gap-x-6 sm:grid-cols-2 [&_section]:flex [&_section]:min-w-0 [&_section]:flex-col [&_section]:items-start [&_section]:gap-3 [&_section]:border-b [&_section]:border-borSec [&_section]:py-5 [&_section:last-child]:border-b-0 sm:[&_section:nth-last-child(2)]:border-b-0">
        <ActionMenus />
        <SearchMenus />
        <section>
          <h3>Select</h3>
          <SelectPreview />
        </section>
        <section>
          <h3>Navigation Menu</h3>
          <NavigationPreview />
        </section>
        <section className="sm:col-span-2">
          <h3>Breadcrumb</h3>
          <p className="text-texSec">
            Hover over a parent page to browse its menu. Select the ellipsis to
            see hidden pages.
          </p>
          <BreadcrumbPreview />
        </section>
      </div>
    </div>
  );
}
