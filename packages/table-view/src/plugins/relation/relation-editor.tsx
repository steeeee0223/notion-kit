import { useMemo, useState } from "react";

import { Icon } from "@notion-kit/icons";
import {
  getRelatedDatabase,
  getRelatedRowOptions,
} from "@notion-kit/table-hook";
import type {
  PropertyReference,
  RelationConfig,
} from "@notion-kit/table-hook/plugins";
import { IconBlock, type IconData } from "@notion-kit/ui/icon-block";
import {
  Button,
  Combobox,
  ComboboxContent,
  ComboboxCreatableItem,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  getSortableItemsAfterDrag,
  MenuGroup,
  MenuItem,
  MenuItemAction,
  Sortable,
  TooltipPreset,
} from "@notion-kit/ui/primitives";

import { DataSourceIcon } from "@/common";
import { useRelatedDatabases } from "@/table-contexts";

import { PropertySearch } from "../property-cell";
import type { CellRendererProps } from "../renderers";
import { openRelationSetup } from "./relation-menus";

/** Combobox value of the "New ‹title› in ‹data source›" item */
const CREATE_VALUE = "\u0000create-row";

interface RowGroup {
  label: string;
  items: PropertyReference[];
  sortable?: boolean;
  creatable?: boolean;
}

export function RelationEditor({
  close,
  config,
  data,
  onChange,
  propId,
}: Pick<
  CellRendererProps<PropertyReference[], RelationConfig>,
  "config" | "data" | "onChange" | "propId"
> & { close: () => void }) {
  const { table, propertySources, local } = useRelatedDatabases();
  const target = getRelatedDatabase(config.databaseId, local, propertySources);
  const [search, setSearch] = useState("");
  const single = config.limit === "one";
  const query = search.trim();

  const choices = useMemo(
    () =>
      new Map(
        [...data, ...(target ? getRelatedRowOptions(target) : [])].map(
          (reference) => [reference.id, reference],
        ),
      ),
    [data, target],
  );
  const icons = useMemo(
    () => new Map(target?.rows.map(({ id, icon }) => [id, icon])),
    [target],
  );

  if (!target) {
    return (
      <MenuGroup>
        <MenuItem
          icon={<Icon.ArrowUpRightSquare />}
          label="Choose a related data source"
          onClick={() => {
            close();
            openRelationSetup(table, propId);
          }}
        />
      </MenuGroup>
    );
  }

  const titleProperty = target.properties.find(
    ({ type, isDeleted }) => type === "title" && !isDeleted,
  );
  // New rows take the search as their title.
  const localTitle = target.id === local.id ? titleProperty : undefined;
  const canCreate = Boolean(localTitle ?? target.createRow);
  const selectedIds = data.map(({ id }) => id);
  const selected = new Set(selectedIds);

  const setLinked = (reference: PropertyReference, linked: boolean) => {
    onChange((current) => {
      if (linked && single) return [reference];
      const others = current.filter(({ id }) => id !== reference.id);
      return linked ? [...others, reference] : others;
    });
    if (linked && single) close();
  };

  const createRow = () => {
    const reference = localTitle
      ? {
          id: table.addRow({ initialValues: { [localTitle.id]: query } }),
          name: query,
        }
      : target.createRow?.(query);
    if (reference) {
      setLinked(reference, true);
      setSearch("");
    }
  };

  const showSelected = !query && data.length > 0;
  const groups: RowGroup[] = [];
  if (showSelected) {
    groups.push({
      label: `${data.length} selected`,
      items: data,
      sortable: data.length > 1,
    });
  }
  groups.push({
    label: showSelected ? "Select more" : "Select a row",
    items: [...choices.values()].filter(
      ({ id }) => !showSelected || !selected.has(id),
    ),
  });
  const createLabel = `New ${query} in ${target.name}`;
  if (query && canCreate) {
    groups.push({
      label: createLabel,
      items: [{ id: CREATE_VALUE, name: query }],
      creatable: true,
    });
  }

  return (
    <Combobox
      multiple
      inline
      open
      items={Combobox.createItems<PropertyReference, string>(groups, {
        getValue: ({ id }) => id,
        getLabel: ({ name }) => name,
      })}
      value={selectedIds}
      inputValue={search}
      onInputValueChange={setSearch}
      onValueChange={(ids) => {
        if (ids.includes(CREATE_VALUE)) {
          createRow();
          return;
        }
        const added = ids.find((id) => !selected.has(id));
        const changed = added ?? selectedIds.find((id) => !ids.includes(id));
        const reference =
          changed === undefined ? undefined : choices.get(changed);
        if (reference) setLinked(reference, added !== undefined);
      }}
    >
      <PropertySearch
        label={canCreate ? "Link or create a row" : "Link a row"}
        placeholder={canCreate ? "Link or create a row..." : "Link a row..."}
        onClose={close}
        addon={
          <span className="ml-auto flex max-w-1/2 shrink-0 items-center gap-1 text-secondary">
            In
            <DataSourceIcon icon={target.icon} inline />
            <span className="truncate font-medium text-primary">
              {target.name}
            </span>
          </span>
        }
      />
      <ComboboxContent variant="inline">
        <ComboboxEmpty>No matches.</ComboboxEmpty>
        <ComboboxList>
          {(group: RowGroup) => (
            <ComboboxGroup key={group.label} items={group.items}>
              {group.creatable ? (
                <ComboboxCreatableItem value={CREATE_VALUE}>
                  {createLabel}
                </ComboboxCreatableItem>
              ) : (
                <>
                  <ComboboxLabel title={group.label} />
                  <Sortable.Root
                    disabled={!group.sortable}
                    onDragEnd={(event) =>
                      onChange((selected) =>
                        getSortableItemsAfterDrag(selected, event),
                      )
                    }
                  >
                    <Sortable.List>
                      {group.items.map((reference, index) => {
                        const linked = selected.has(reference.id);
                        return (
                          <RowItem
                            key={reference.id}
                            index={index}
                            reference={reference}
                            icon={icons.get(reference.id)}
                            linked={linked}
                            sortable={group.sortable}
                            onToggle={() => setLinked(reference, !linked)}
                          />
                        );
                      })}
                    </Sortable.List>
                  </Sortable.Root>
                </>
              )}
            </ComboboxGroup>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

interface RowItemProps {
  index: number;
  reference: PropertyReference;
  icon?: IconData;
  linked: boolean;
  sortable?: boolean;
  onToggle: () => void;
}

function RowItem({
  index,
  reference,
  icon,
  linked,
  sortable,
  onToggle,
}: RowItemProps) {
  const { name } = reference;
  const action = linked ? "Unlink row" : "Link row";
  return (
    <Sortable.Item
      id={reference.id}
      index={index}
      disabled={!sortable}
      className="group/row"
    >
      <ComboboxItem
        value={reference.id}
        showIndicator={false}
        className="pr-10"
        icon={
          sortable ? (
            <Sortable.Handle
              aria-label={`Move ${name}`}
              className="h-6 w-4.5"
            />
          ) : null
        }
        label={
          <span className="flex min-w-0 items-center gap-1.5">
            {icon && <IconBlock icon={icon} className="size-4 shrink-0 p-0" />}
            <span className="truncate underline decoration-muted underline-offset-2">
              {name}
            </span>
          </span>
        }
      />
      <MenuItemAction className="absolute top-1/2 right-3 -translate-y-1/2 opacity-0 group-hover/row:opacity-100 group-has-data-highlighted/row:opacity-100">
        <TooltipPreset description={action} side="top">
          <Button
            tabIndex={-1}
            className="size-6 bg-popover p-0"
            aria-label={`${action} ${name}`}
            onClick={onToggle}
          >
            {linked ? (
              <Icon.Minus className="size-3.5 fill-icon" />
            ) : (
              <Icon.Plus className="size-3.5 fill-icon" />
            )}
          </Button>
        </TooltipPreset>
      </MenuItemAction>
    </Sortable.Item>
  );
}
