# Menu anatomy

## Menu headers

Place the header outside the list so it stays visible as the list scrolls.

For a single search field, use `AutocompleteFilterHeader`, `SelectFilterHeader`, `DropdownMenuFilterHeader`, or `ComboboxFilterHeader`. Each renders its own input. Give the field an accessible name. Only Autocomplete includes a search icon. `CommandInput` has its own filled header.

The [select cell](../../../../packages/table-view/src/plugins/select/select-menu/select-menu.tsx) uses `ComboboxFilterHeader variant="filled"`. Pass the selected chips through `ComboboxValue` and let the header render the input. Only `ComboboxFilterHeader` accepts `variant="filled"`.

Use `MenuHeader` for a title or a row of actions. In the [icon menu](../../../../packages/ui/src/icon-menu/icon-grid-menu/menu-search-bar.tsx), put `AutocompleteInput` beside the buttons. A nested filter header would double the padding. Give the input `flex-1` so the buttons keep their width.

```tsx
<MenuHeader>
  <AutocompleteInput
    className="flex-1"
    aria-label="Filter icons"
    placeholder="Filter..."
  />
  <Button size="icon-sm" aria-label="Random" onClick={onRandomSelect}>
    <Shuffle size={16} />
  </Button>
  {Palette}
</MenuHeader>
```

## Filter with explicit groups

[Select](../../../../packages/ui/src/timezone-menu/index.tsx) for values, [DropdownMenu](../../../../packages/registry/src/dropdown-menu-filter/dropdown-menu-filter.tsx) for actions

```tsx
<SelectFilter>
  <Select>
    <SelectTrigger aria-label="City">
      <SelectValue />
    </SelectTrigger>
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

## Where the list goes

If a popover or cell editor already positions the menu, set `inline` on `Autocomplete` or `Combobox`. Put the list directly under the root. It stays open by default.

For a popup anchored to the input, wrap the list in `AutocompleteContent` or `ComboboxContent`. Keep the input outside that wrapper.

## Filter grouped data in a floating Autocomplete

[Autocomplete](../../../../packages/registry/src/autocomplete-default/autocomplete-default.tsx) for search, [Combobox](../../../../packages/registry/src/combobox-multiple-floating/combobox-multiple-floating.tsx) for selection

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
            {(city) => (
              <AutocompleteItem key={city} value={city} label={city} />
            )}
          </AutocompleteCollection>
        </AutocompleteGroup>
      )}
    </AutocompleteList>
  </AutocompleteContent>
</Autocomplete>;
```

## [Inline Autocomplete](../../../../packages/registry/src/autocomplete-popover/autocomplete-popover.tsx)

```tsx
<Autocomplete items={groups} inline>
  <AutocompleteFilterHeader aria-label="Search cities" />
  <AutocompleteList>{renderGroup}</AutocompleteList>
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
<Combobox multiple items={groups} inline>
  <ComboboxFilterHeader variant="filled" aria-label="Search tags">
    <ComboboxValue>{renderChips}</ComboboxValue>
  </ComboboxFilterHeader>
  <ComboboxList>{renderGroup}</ComboboxList>
</Combobox>
```

## Creatable item

[Combobox](../../../../packages/registry/src/combobox-multiple-inline/combobox-multiple-inline.tsx). Append a group with `items: [candidate]` only for a nonempty, unique candidate. Create and select it in `onValueChange`, then clear the query.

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
