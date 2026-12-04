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
import { IconBlock, type IconData } from "@notion-kit/ui/icon-block";
import {
  Button,
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  getSortableItemsAfterDrag,
  MenuGroup,
  MenuItem,
  MenuItemAction,
  Sortable,
  TooltipPreset,
} from "@notion-kit/ui/primitives";

import { PropertySearch } from "../property-cell";
import type { CellRendererProps } from "../renderers";
import { DatabaseIcon, openRelationSetup } from "./relation-menus";
import { useRelatedDatabases } from "./use-related-databases";

/** Combobox value of the "New ‹title› in ‹data source›" item */
const CREATE_VALUE = "\u0000create-page";

interface PageGroup {
  label?: string;
  items: string[];
  sortable?: boolean;
}

interface RelationEditorProps extends CellRendererProps<
  PropertyReference[],
  RelationConfig
> {
  close: () => void;
}

/**
 * @summary Links rows of the related data source to a relation cell
 */
export function RelationEditor({ close, ...props }: RelationEditorProps) {
  const { table, propertySources, local } = useRelatedDatabases();
  const target = getRelatedDatabase(
    props.config.databaseId,
    local,
    propertySources,
  );
  const [search, setSearch] = useState("");
  const single = props.config.limit === "one";
  const query = search.trim();

  const choices = useMemo(
    () =>
      new Map(
        [...props.data, ...(target ? getRelatedRowOptions(target) : [])].map(
          (reference) => [reference.id, reference],
        ),
      ),
    [props.data, target],
  );
  const icons = useMemo(
    () => new Map(target?.rows.map(({ id, icon }) => [id, icon])),
    [target],
  );

  if (!target) {
    return (
      <MenuGroup className="py-1">
        <MenuItem
          icon={<Icon.ArrowUpRightSquare />}
          label="Choose a related data source"
          onClick={() => {
            close();
            openRelationSetup(table, props.propId);
          }}
        />
      </MenuGroup>
    );
  }

  const titleProperty = target.properties.find(
    ({ type, isDeleted }) => type === "title" && !isDeleted,
  );
  const canCreate =
    (target.id === local.id && Boolean(titleProperty)) ||
    Boolean(propertySources?.createRelatedRow);
  const selectedIds = props.data.map(({ id }) => id);

  const link = (reference: PropertyReference) => {
    props.onChange((selected) =>
      single
        ? [reference]
        : [...selected.filter(({ id }) => id !== reference.id), reference],
    );
    if (single) close();
  };
  const unlink = (id: string) =>
    props.onChange((selected) => selected.filter((item) => item.id !== id));

  const createPage = () => {
    const reference =
      target.id === local.id && titleProperty
        ? {
            id: table.addRow({ initialValues: { [titleProperty.id]: query } }),
            name: query,
          }
        : propertySources?.createRelatedRow?.(target.id, query);
    if (!reference) return;
    setSearch("");
    link(reference);
  };

  const groups: PageGroup[] = [];
  if (query) {
    const keyword = query.toLowerCase();
    groups.push({
      label: "Select a page",
      items: [...choices.values()]
        .filter((reference) =>
          referenceLabel(reference).toLowerCase().includes(keyword),
        )
        .map(({ id }) => id),
    });
    if (canCreate) groups.push({ items: [CREATE_VALUE] });
  } else if (selectedIds.length > 0) {
    groups.push({
      label: `${selectedIds.length} selected`,
      items: selectedIds,
      sortable: selectedIds.length > 1,
    });
    groups.push({
      label: "Select more",
      items: [...choices.keys()].filter((id) => !selectedIds.includes(id)),
    });
  } else {
    groups.push({ label: "Select a page", items: [...choices.keys()] });
  }
  const visibleGroups = groups.filter(({ items }) => items.length > 0);

  return (
    <Combobox<string, true>
      multiple
      inline
      open
      filter={null}
      items={visibleGroups}
      value={selectedIds}
      inputValue={search}
      onInputValueChange={setSearch}
      onValueChange={(ids) => {
        if (ids.includes(CREATE_VALUE)) {
          createPage();
          return;
        }
        const added = ids.find((id) => !selectedIds.includes(id));
        const reference = added ? choices.get(added) : undefined;
        if (reference) {
          link(reference);
          return;
        }
        const removed = selectedIds.find((id) => !ids.includes(id));
        if (removed) unlink(removed);
      }}
    >
      <PropertySearch
        label={canCreate ? "Link or create a page" : "Link a page"}
        placeholder={canCreate ? "Link or create a page..." : "Link a page..."}
        onClose={close}
        addon={
          <span className="ml-auto flex max-w-1/2 shrink-0 items-center gap-1 text-secondary">
            In
            <DatabaseIcon database={target} className="size-4 shrink-0 p-0" />
            <span className="truncate font-medium text-primary">
              {target.name}
            </span>
          </span>
        }
      />
      <ComboboxContent variant="inline" className="py-1">
        <ComboboxEmpty>No matches.</ComboboxEmpty>
        <ComboboxList>
          {(group: PageGroup) =>
            group.items[0] === CREATE_VALUE ? (
              <ComboboxGroup key={CREATE_VALUE} items={group.items}>
                {visibleGroups.length > 1 && <ComboboxSeparator />}
                <ComboboxItem
                  value={CREATE_VALUE}
                  aria-label={`New ${query} in ${target.name}`}
                  showIndicator={false}
                  icon={<Icon.Plus className="size-4 fill-icon" />}
                  label={
                    <span className="flex min-w-0 items-center gap-1 text-secondary">
                      New
                      <span className="truncate text-primary">{query}</span>
                      in
                      <DatabaseIcon
                        database={target}
                        className="size-4 shrink-0 p-0"
                      />
                      <span className="truncate text-primary">
                        {target.name}
                      </span>
                    </span>
                  }
                />
              </ComboboxGroup>
            ) : (
              <ComboboxGroup key={group.label} items={group.items}>
                {group.label && <ComboboxLabel title={group.label} />}
                <Sortable.Root
                  disabled={!group.sortable}
                  onDragEnd={(event) =>
                    props.onChange((selected) =>
                      getSortableItemsAfterDrag(selected, event),
                    )
                  }
                >
                  <Sortable.List>
                    {group.items.map((id, index) => {
                      const reference = choices.get(id);
                      if (!reference) return null;
                      const linked = selectedIds.includes(id);
                      return (
                        <PageItem
                          key={id}
                          index={index}
                          reference={reference}
                          icon={icons.get(id)}
                          linked={linked}
                          sortable={group.sortable}
                          onToggle={() =>
                            linked ? unlink(id) : link(reference)
                          }
                        />
                      );
                    })}
                  </Sortable.List>
                </Sortable.Root>
              </ComboboxGroup>
            )
          }
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

interface PageItemProps {
  index: number;
  reference: PropertyReference;
  icon?: IconData;
  linked: boolean;
  sortable?: boolean;
  onToggle: () => void;
}

function PageItem({
  index,
  reference,
  icon,
  linked,
  sortable,
  onToggle,
}: PageItemProps) {
  const name = referenceLabel(reference);
  const action = linked ? "Unlink page" : "Link page";
  return (
    <Sortable.Item
      id={reference.id}
      index={index}
      disabled={!sortable}
      className="group/page"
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
      <MenuItemAction className="absolute top-1/2 right-3 -translate-y-1/2 opacity-0 group-hover/page:opacity-100 group-has-data-highlighted/page:opacity-100">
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
