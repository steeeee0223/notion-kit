import { useMemo } from "react";

import {
  referenceLabel,
  type PersonConfig,
  type PropertyReference,
} from "@notion-kit/table-hook/plugins";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from "@notion-kit/ui/primitives";

import { useTableViewCtx } from "@/table-contexts";

import { PropertySearch } from "../property-cell";
import { ReferenceAvatar, ReferenceChips } from "../reference-label";

export function PeoplePicker({
  accounts,
  value,
  onChange,
  limit,
  onClose,
}: {
  accounts?: readonly PropertyReference[];
  value: PropertyReference[];
  onChange: (people: PropertyReference[]) => void;
  limit: PersonConfig["limit"];
  onClose?: () => void;
}) {
  const { propertySources } = useTableViewCtx();
  const options = accounts ?? propertySources?.people;
  const single = limit === "one";
  const choices = useMemo(
    () =>
      new Map(
        [...value, ...(options ?? [])].map((option) => [option.id, option]),
      ),
    [value, options],
  );
  const items = useMemo(
    () =>
      Combobox.createItems([...choices.values()], {
        getValue: ({ id }) => id,
        getLabel: referenceLabel,
      }),
    [choices],
  );
  return (
    <Combobox
      inline
      open
      multiple
      items={items}
      value={value.map(({ id }) => id)}
      onValueChange={(ids) =>
        onChange(
          (single ? ids.slice(-1) : ids).flatMap((id) => {
            const item = choices.get(id);
            return item ? [item] : [];
          }),
        )
      }
    >
      <ComboboxContent variant="inline">
        <PropertySearch
          label="Search people"
          placeholder="Search people"
          variant="floating"
          onClose={onClose}
        >
          <ReferenceChips
            getName={(id) => {
              const reference = choices.get(id);
              return reference && referenceLabel(reference);
            }}
            getIcon={(id) => {
              const reference = choices.get(id);
              return reference && <ReferenceAvatar reference={reference} />;
            }}
          />
        </PropertySearch>
        <ComboboxEmpty>No matches.</ComboboxEmpty>
        <ComboboxList>
          <ComboboxGroup>
            <ComboboxLabel
              title={
                single ? "Select one person" : "Select as many as you like"
              }
            />
            <ComboboxCollection>
              {(item: PropertyReference) => (
                <ComboboxItem
                  key={item.id}
                  value={item.id}
                  label={referenceLabel(item)}
                  icon={<ReferenceAvatar reference={item} />}
                />
              )}
            </ComboboxCollection>
          </ComboboxGroup>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
