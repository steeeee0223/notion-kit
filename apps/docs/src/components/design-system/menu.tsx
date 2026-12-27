import { useState, type MouseEvent } from "react";

import { Icon } from "@notion-kit/icons";
import { PageBreadcrumb } from "@notion-kit/ui/navbar/presets";
import {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteFilterHeader,
  AutocompleteGroup,
  AutocompleteItem,
  AutocompleteList,
  Button,
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxFilterHeader,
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
  MenuGroup,
  MenuHeader,
  MenuInput,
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

const navigationGroups = [
  {
    title: "Foundations",
    links: [
      { href: "/design-system", label: "Typography" },
      { href: "/design-system/color-palette", label: "Color palette" },
    ],
  },
  {
    title: "Controls",
    links: [
      { href: "/design-system/button", label: "Button" },
      { href: "/design-system/menu", label: "Menu" },
      { href: "/design-system/interactions", label: "Interactions" },
    ],
  },
];

function NavigationPreview() {
  return (
    <NavigationMenu aria-label="Design system">
      <NavigationMenuList>
        {navigationGroups.map(({ title, links }) => (
          <NavigationMenuItem key={title}>
            <NavigationMenuTrigger>{title}</NavigationMenuTrigger>
            <NavigationMenuContent>
              <MenuGroup role="presentation">
                {links.map(({ href, label }) => (
                  <NavigationMenuLink
                    key={href}
                    href={href}
                    className="block h-auto p-0"
                  >
                    <MenuItem role="presentation" label={label} />
                  </NavigationMenuLink>
                ))}
              </MenuGroup>
            </NavigationMenuContent>
          </NavigationMenuItem>
        ))}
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

const sortedPages = [
  ...pages,
  "Design system",
  "Engineering wiki",
  "Feedback",
  "Interview notes",
  "Launch checklist",
  "Meeting notes",
  "Onboarding",
  "Product specs",
  "Project plan",
  "Quarterly goals",
  "Sprint planning",
  "Weekly updates",
].sort();
const headerExamples = [
  {
    variant: "default",
    title: "Default",
    description: "An inset field for searching pages.",
  },
  {
    variant: "filled",
    title: "Filled",
    description: "A shaded row for editing a table cell.",
  },
  {
    variant: "default",
    action: true,
    title: "Default with action",
    description: "A sort button next to the field.",
  },
] as const;

export function MenuHeaderPreview() {
  const [descending, setDescending] = useState(false);

  return (
    <div className={layout}>
      <div className="grid gap-5 lg:grid-cols-3">
        {headerExamples.map((example) => {
          const { title, description, variant } = example;
          const custom = "action" in example;
          const items =
            custom && descending ? [...sortedPages].reverse() : sortedPages;
          const input = {
            "aria-label": `Search pages (${title})`,
            placeholder: "Search pages...",
          };
          return (
            <section key={title} className="min-w-0">
              <h3>{title}</h3>
              <p className="mt-1 mb-3 text-texSec">{description}</p>
              <div className="overflow-hidden rounded-xl border bg-popBac">
                <Combobox items={items} inline open>
                  {custom ? (
                    <MenuHeader>
                      <MenuInput>
                        <ComboboxInput {...input} />
                      </MenuInput>
                      <Button
                        size="sm"
                        aria-label="Sort descending"
                        aria-pressed={descending}
                        onClick={() => setDescending((value) => !value)}
                      >
                        {descending ? "Z–A" : "A–Z"}
                      </Button>
                    </MenuHeader>
                  ) : (
                    <ComboboxFilterHeader {...input} variant={variant} />
                  )}
                  <ComboboxContent variant="inline">
                    <ComboboxEmpty>No pages found</ComboboxEmpty>
                    <ComboboxList className="max-h-24">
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
          );
        })}
      </div>
    </div>
  );
}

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
            <ComboboxFilterHeader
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
            <AutocompleteFilterHeader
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

function preventPreviewLinkNavigation(event: MouseEvent) {
  if (event.target instanceof Element && event.target.closest("a")) {
    event.preventDefault();
  }
}

export function MenuExamples() {
  return (
    <div className={layout} onClickCapture={preventPreviewLinkNavigation}>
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
