# Menu anatomy

## Filter with explicit groups

[Select](../../../../packages/ui/src/timezone-menu/index.tsx) for values · [DropdownMenu](../../../../packages/registry/src/dropdown-menu-filter/dropdown-menu-filter.tsx) for actions

```tsx
<SelectFilter>
  <Select>
    <SelectTrigger aria-label="City"><SelectValue /></SelectTrigger>
    <SelectContent>
      <SelectInput aria-label="Search cities" />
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
  <AutocompleteInput aria-label="Search cities" />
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
  <AutocompleteInput aria-label="Search cities" />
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
  <ComboboxChips variant="inline" hideClearButton>
    <ComboboxValue>{renderChips}</ComboboxValue>
    <ComboboxChipsInput aria-label="Search tags" />
  </ComboboxChips>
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
