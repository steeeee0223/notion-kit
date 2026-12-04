import { useMemo } from "react";

import type { PropertyReference } from "@notion-kit/table-hook/plugins";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Combobox,
  ComboboxChip,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxValue,
} from "@notion-kit/ui/primitives";

import { getReferenceColor, OptionTag } from "@/common";

import { PropertyCellValues, PropertySearch } from "./property-cell";

/**
 * @summary People or related rows in a cell, shown like select options
 */
export function ReferenceTags({
  references,
  wrapped,
}: {
  references: readonly PropertyReference[];
  wrapped?: boolean;
}) {
  if (references.length === 0) return null;
  return (
    <PropertyCellValues wrapped={wrapped}>
      {references.map(({ id, name }) => (
        <OptionTag key={id} name={name} color={getReferenceColor(name)} />
      ))}
    </PropertyCellValues>
  );
}

export function ReferenceAvatar({
  reference,
}: {
  reference: PropertyReference;
}) {
  return (
    <Avatar className="size-5">
      {reference.avatarUrl && <AvatarImage src={reference.avatarUrl} alt="" />}
      <AvatarFallback>
        {reference.name.slice(0, 1).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );
}

export function ReferencePicker({
  value,
  options,
  label,
  onChange,
  single,
  avatars,
  heading,
  onClose,
}: {
  value: PropertyReference[];
  options: readonly PropertyReference[];
  label: string;
  onChange: (value: PropertyReference[]) => void;
  single?: boolean;
  avatars?: boolean;
  heading?: string;
  onClose?: () => void;
}) {
  const choices = useMemo(
    () => new Map([...value, ...options].map((option) => [option.id, option])),
    [value, options],
  );
  const items = useMemo(
    () =>
      Combobox.createItems([...choices.values()], {
        getValue: ({ id }) => id,
        getLabel: ({ name }) => name,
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
      <PropertySearch label={label} placeholder={label} onClose={onClose}>
        <ComboboxValue>
          {(selected: string[]) => (
            <>
              {selected.map((id) => {
                const reference = choices.get(id);
                return (
                  <ComboboxChip key={id}>
                    <span className="flex items-center gap-1">
                      {avatars && reference && (
                        <ReferenceAvatar reference={reference} />
                      )}
                      <span className="truncate">{reference?.name ?? id}</span>
                    </span>
                  </ComboboxChip>
                );
              })}
            </>
          )}
        </ComboboxValue>
      </PropertySearch>
      <ComboboxContent variant="inline">
        <ComboboxEmpty>No matches.</ComboboxEmpty>
        <ComboboxList>
          <ComboboxGroup>
            {heading && <ComboboxLabel title={heading} />}
            <ComboboxCollection>
              {(item: PropertyReference) => (
                <ComboboxItem
                  key={item.id}
                  value={item.id}
                  label={item.name}
                  icon={
                    avatars ? <ReferenceAvatar reference={item} /> : undefined
                  }
                />
              )}
            </ComboboxCollection>
          </ComboboxGroup>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
