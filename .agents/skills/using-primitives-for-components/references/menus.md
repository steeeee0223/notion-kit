# Menu anatomy

## Menu headers

Keep the header above the scrolling list. Choose its appearance independently of `inline` or `floating` content positioning.

- **Single field** — Use the matching `FilterHeader` directly. Give it a fixed accessible name. Autocomplete shows a search icon by default. Select and DropdownMenu opt in with `searchIcon`.
- **[Icon Menu](../../../../packages/ui/src/icon-menu/icon-grid-menu/menu-search-bar.tsx)** — Use the default `MenuHeader` with `AutocompleteInput` and sibling actions. Avoid nesting a filter header, which would add spacing twice.
- **[Select cell](../../../../packages/table-view/src/plugins/select/select-menu/select-menu.tsx)** — Use `ComboboxFilterHeader variant="filled"`. Pass `ComboboxValue` with the selected chips as children. The header renders the input. Only the Combobox filter header supports `filled`.
- **No input** — Place the title or actions directly inside `MenuHeader`.

```tsx
<MenuHeader>
  <AutocompleteInput aria-label="Filter icons" placeholder="Filter..." />
  <Button size="icon-sm" aria-label="Random" onClick={onRandomSelect}>
    <Shuffle size={16} />
  </Button>
  {Palette}
</MenuHeader>
```

## Filter with explicit groups

[Select](../../../../packages/ui/src/timezone-menu/index.tsx) for values · [DropdownMenu](../../../../packages/registry/src/dropdown-menu-filter/dropdown-menu-filter.tsx) for actions

```tsx
<SelectFilter>
  <Select>
    <SelectTrigger aria-label="City"><SelectValue /></SelectTrigger>
    <SelectContent>
      <SelectFilterHeader aria-label="Search cities" />
      <SelectEmpty>No matches</SelectEmpty>
      <SelectList>
        <SelectGroup>
          <SelectLabel title="Japan" />
          <SelectItem value="tyo" label="Tokyo" />
          <SelectItem value="osa" label="Osaka" />
        </SelectGroup>
        <SelectGroup>
          <SelectLabel title="Taiwan" />
          <SelectItem value="tpe" label="Taipei" />
          <SelectItem value="khh" label="Kaohsiung" />
        </SelectGroup>
      </SelectList>
    </SelectContent>
  </Select>
</SelectFilter>
```

## Filter with grouped data · Floating Autocomplete

[Autocomplete](../../../../packages/registry/src/autocomplete-default/autocomplete-default.tsx) for search · [Combobox](../../../../packages/registry/src/combobox-multiple-floating/combobox-multiple-floating.tsx) for selection

```tsx
const groups = [
  { label: "Japan", items: ["Tokyo", "Osaka"] },
  { label: "Taiwan", items: ["Taipei", "Kaohsiung"] },
];

<Autocomplete items={groups}>
  <AutocompleteFilterHeader aria-label="Search cities" />
  <AutocompleteContent>
    <AutocompleteEmpty>No matches</AutocompleteEmpty>
    <AutocompleteList>
      {(group) => (
        <AutocompleteGroup key={group.label} items={group.items}>
          <AutocompleteLabel title={group.label} />
          <AutocompleteCollection>
            {(city) => <AutocompleteItem key={city} value={city} label={city} />}
          </AutocompleteCollection>
        </AutocompleteGroup>
      )}
    </AutocompleteList>
  </AutocompleteContent>
</Autocomplete>
```

## [Inline Autocomplete](../../../../packages/registry/src/autocomplete-popover/autocomplete-popover.tsx)

```tsx
<Autocomplete items={groups} open>
  <AutocompleteFilterHeader aria-label="Search cities" />
  <AutocompleteContent variant="inline">
    <AutocompleteList>{renderGroup}</AutocompleteList>
  </AutocompleteContent>
</Autocomplete>
```

## [Floating Combobox](../../../../packages/registry/src/combobox-multiple-floating/combobox-multiple-floating.tsx)

```tsx
<Combobox multiple items={groups}>
  <ComboboxChips>
    <ComboboxValue>{renderChips}</ComboboxValue>
    <ComboboxChipsInput aria-label="Search tags" />
  </ComboboxChips>
  <ComboboxContent>
    <ComboboxList>{renderGroup}</ComboboxList>
  </ComboboxContent>
</Combobox>
```

## [Inline Combobox](../../../../packages/registry/src/combobox-multiple-inline/combobox-multiple-inline.tsx)

```tsx
<Combobox multiple items={groups} inline open>
  <ComboboxFilterHeader variant="filled" aria-label="Search tags">
    <ComboboxValue>{renderChips}</ComboboxValue>
  </ComboboxFilterHeader>
  <ComboboxContent variant="inline">
    <ComboboxList>{renderGroup}</ComboboxList>
  </ComboboxContent>
</Combobox>
```

## Creatable item

[Combobox](../../../../packages/registry/src/combobox-multiple-inline/combobox-multiple-inline.tsx) · Append a group with `items: [candidate]` only for a nonempty, unique candidate. Create and select it in `onValueChange`, then clear the query.

```tsx
<ComboboxList>
  {(group) => (
    <ComboboxGroup key={group.label} items={group.items}>
      <ComboboxLabel title={group.label} />
      {group.creatable ? (
        <ComboboxCreatableItem value={candidate} />
      ) : (
        <ComboboxCollection>
          {(tag) => <ComboboxItem key={tag} value={tag} label={tag} />}
        </ComboboxCollection>
      )}
    </ComboboxGroup>
  )}
</ComboboxList>
```
