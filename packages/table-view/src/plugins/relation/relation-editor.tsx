import { useMemo, useState } from "react";

import { Icon } from "@notion-kit/icons";
import {
  getRelatedDatabase,
  getRelatedRowOptions,
} from "@notion-kit/table-hook";
import {
  referenceLabel,
  type PropertyReference,
  type RelationConfig,
} from "@notion-kit/table-hook/plugins";
import type { IconData } from "@notion-kit/ui/icon-block";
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
import {
  getReferenceRowIcons,
  ReferenceChips,
  ReferenceRowIcon,
} from "../reference-label";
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

function groupRelationRows({
  data,
  choices,
  selected,
  query,
  createIn,
}: {
  data: PropertyReference[];
  choices: Iterable<PropertyReference>;
  selected: ReadonlySet<string>;
  query: string;
  createIn?: string;
}): RowGroup[] {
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
    items: [...choices].filter(({ id }) => !showSelected || !selected.has(id)),
  });
  if (query && createIn !== undefined) {
    groups.push({
      label: `New ${query} in ${createIn}`,
      items: [{ id: CREATE_VALUE, name: query }],
      creatable: true,
    });
  }
  return groups;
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
> & { close?: () => void }) {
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
  const icons = getReferenceRowIcons(target?.rows);

  if (!target) {
    return (
      <MenuGroup>
        <MenuItem
          icon={<Icon.ArrowUpRightSquare />}
          label="Choose a related data source"
          aria-disabled={!close || undefined}
          data-disabled={!close ? "" : undefined}
          onClick={() => {
            if (!close) return;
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
    if (linked && single) close?.();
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

  const groups = groupRelationRows({
    data,
    choices: choices.values(),
    selected,
    query,
    createIn: canCreate ? target.name : undefined,
  });
  const searchLabel = canCreate ? "Link or create a row" : "Link a row";

  function renderGroup(group: RowGroup) {
    if (group.creatable) {
      return (
        <ComboboxCreatableItem value={CREATE_VALUE}>
          {group.label}
        </ComboboxCreatableItem>
      );
    }

    const rows = group.items.map((reference, index) => {
      const linked = selected.has(reference.id);
      return (
        <RowItem
          key={reference.id}
          index={index}
          reference={reference}
          icon={icons?.get(reference.id)}
          linked={linked}
          sortable={group.sortable}
          onToggle={() => setLinked(reference, !linked)}
        />
      );
    });
    return (
      <>
        <ComboboxLabel title={group.label} />
        {group.sortable ? (
          <Sortable.Root
            onDragEnd={(event) =>
              onChange((current) => getSortableItemsAfterDrag(current, event))
            }
          >
            <Sortable.List>{rows}</Sortable.List>
          </Sortable.Root>
        ) : (
          rows
        )}
      </>
    );
  }

  return (
    <Combobox
      multiple
      inline
      open
      items={Combobox.createItems<PropertyReference, string>(groups, {
        getValue: ({ id }) => id,
        getLabel: referenceLabel,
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
      <ComboboxContent variant="inline">
        <PropertySearch
          label={searchLabel}
          placeholder={`${searchLabel}...`}
          variant="floating"
          onClose={close}
          addon={
            <span className="flex max-w-1/2 shrink-0 items-center gap-1 pr-1.5 text-texSec">
              In
              <DataSourceIcon icon={target.icon} inline />
              <span className="truncate font-medium text-texPri">
                {target.name}
              </span>
            </span>
          }
        >
          <ReferenceChips
            getName={(id) => {
              const reference = choices.get(id);
              return reference && referenceLabel(reference);
            }}
            getIcon={(id) => <ReferenceRowIcon icon={icons?.get(id)} />}
          />
        </PropertySearch>
        <ComboboxEmpty>No matches.</ComboboxEmpty>
        <ComboboxList>
          {(group: RowGroup) => (
            <ComboboxGroup key={group.label} items={group.items}>
              {renderGroup(group)}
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
  const name = referenceLabel(reference);
  const action = linked ? "Unlink row" : "Link row";
  const rowIcon = <ReferenceRowIcon key="row" icon={icon} />;
  const content = (
    <>
      <ComboboxItem
        value={reference.id}
        showIndicator={false}
        className="pr-10"
        icon={
          sortable
            ? [
                <Sortable.Handle
                  key="move"
                  aria-label={`Move ${name}`}
                  className="h-6 w-4.5"
                />,
                rowIcon,
              ]
            : rowIcon
        }
        label={name}
      />
      <MenuItemAction className="absolute top-1/2 right-3 -translate-y-1/2 opacity-0 group-hover/row:opacity-100 group-has-data-highlighted/row:opacity-100">
        <TooltipPreset description={action} side="top">
          <Button
            tabIndex={-1}
            size="icon-xs"
            variant="outline:secondary"
            className="bg-popBac"
            aria-label={`${action} ${name}`}
            onClick={onToggle}
          >
            {linked ? (
              <Icon.Minus className="size-3.5" />
            ) : (
              <Icon.Plus className="size-3.5" />
            )}
          </Button>
        </TooltipPreset>
      </MenuItemAction>
    </>
  );

  return sortable ? (
    <Sortable.Item id={reference.id} index={index} className="group/row">
      {content}
    </Sortable.Item>
  ) : (
    <div className="group/row relative">{content}</div>
  );
}
