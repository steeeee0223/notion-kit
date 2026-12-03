import { useState } from "react";

import { Icon } from "@notion-kit/icons";
import {
  getRelatedDatabase,
  getRelatedRowOptions,
  TableViewMenuPage,
} from "@notion-kit/table-hook";
import {
  referenceLabel,
  type PropertyReference,
  type RelationConfig,
  type RelationPlugin,
} from "@notion-kit/table-hook/plugins";
import {
  Button,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  Input,
} from "@notion-kit/ui/primitives";

import { useTableViewCtx } from "@/table-contexts";

import { PropertyEditorCell, propertyMetadata } from "../property-cell";
import { ReferencePicker } from "../reference-picker";
import type { TableUiPlugin } from "../registry";
import {
  createCellRenderer,
  createConfigMenuRenderer,
  type CellRendererProps,
} from "../renderers";
import { DefaultGroupingValue } from "../utils";
import { RelationConfigItems } from "./relation-menus";
import { useRelatedDatabases } from "./use-related-databases";

function openRelationSetup(
  table: ReturnType<typeof useRelatedDatabases>["table"],
  propId: string,
) {
  table.setTableMenuState({
    open: true,
    page: TableViewMenuPage.EditProp,
    id: propId,
  });
}

function RelationSetupItem({ propId }: { propId: string }) {
  const { table } = useTableViewCtx();
  return (
    <DropdownMenuItem
      icon={<Icon.Sliders />}
      label="Edit property"
      onClick={() => openRelationSetup(table, propId)}
    />
  );
}

function RelationEditor({
  close,
  ...props
}: CellRendererProps<PropertyReference[], RelationConfig> & {
  close: () => void;
}) {
  const { table, propertySources, local } = useRelatedDatabases();
  const target = getRelatedDatabase(
    props.config.databaseId,
    local,
    propertySources,
  );
  const options = target ? getRelatedRowOptions(target) : [];
  const [newTitle, setNewTitle] = useState("");
  const createRelatedPage = (title: string) => {
    if (!target) return;
    const titleProperty = target.properties.find(
      ({ type, isDeleted }) => type === "title" && !isDeleted,
    );
    const reference =
      target.id === local.id && titleProperty
        ? {
            id: table.addRow({ initialValues: { [titleProperty.id]: title } }),
            name: title,
          }
        : propertySources?.createRelatedRow?.(target.id, title);
    if (!reference) return;
    props.onChange((selected) =>
      props.config.limit === "one" ? [reference] : [...selected, reference],
    );
    setNewTitle("");
  };
  const linkedRows = props.data.map((reference) => {
    const row = target?.rows.find(({ id }) => id === reference.id);
    const details = target?.properties.flatMap((property) => {
      if (
        !row ||
        property.isDeleted ||
        !props.config.displayPropertyIds?.includes(property.id)
      )
        return [];
      const plugin = table.atoms.cellPlugins.get()[property.type];
      const data: unknown =
        row.properties[property.id]?.value ?? plugin?.default.data;
      const text = plugin?.toTextValue(data, row);
      return text ? [`${property.name}: ${text}`] : [];
    });
    return {
      ...reference,
      details,
      isLocal: Boolean(row && target?.id === local.id),
    };
  });
  return (
    <div className="flex flex-col gap-2">
      {linkedRows.map((reference) => {
        const { id, href, details, isLocal } = reference;
        const caption = (
          <>
            {referenceLabel(reference)}
            {details?.length ? (
              <small className="block text-secondary">
                {details.join(" · ")}
              </small>
            ) : null}
          </>
        );
        return href ? (
          <a key={id} href={href} className="underline">
            {caption}
          </a>
        ) : isLocal ? (
          <Button
            key={id}
            variant="hint"
            onClick={() => {
              close();
              table.openRow(id);
            }}
          >
            {caption}
          </Button>
        ) : (
          <span key={id}>{caption}</span>
        );
      })}
      {target ? (
        <>
          <ReferencePicker
            value={props.data}
            options={options}
            label="Search related pages"
            single={props.config.limit === "one"}
            onChange={(references) => {
              props.onChange(references);
              if (props.config.limit === "one" && references.length) close();
            }}
          />
          {(target.id === local.id || propertySources?.createRelatedRow) && (
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (newTitle.trim()) createRelatedPage(newTitle.trim());
              }}
            >
              <Input
                aria-label="New related page name"
                value={newTitle}
                onChange={(event) => setNewTitle(event.currentTarget.value)}
              />
              <Button type="submit" disabled={!newTitle.trim()}>
                Create page
              </Button>
            </form>
          )}
        </>
      ) : (
        <Button
          variant="hint"
          onClick={() => {
            close();
            openRelationSetup(table, props.propId);
          }}
        >
          Choose a related data source
        </Button>
      )}
    </div>
  );
}

export function relation(): TableUiPlugin<RelationPlugin> {
  return {
    id: "relation",
    ...propertyMetadata(
      "relation",
      "Relation",
      "Links rows in this or another database.",
    ),
    renderCell: createCellRenderer<RelationPlugin>((props) => (
      <PropertyEditorCell
        cell={props}
        isEmpty={props.textValue.trim().length === 0}
        value={<span className="truncate">{props.textValue}</span>}
        renderEditor={(close) => (
          <div className="p-2">
            <RelationEditor {...props} close={close} />
          </div>
        )}
      />
    )),
    renderConfigMenu: createConfigMenuRenderer<RelationPlugin>((props) =>
      props.config.databaseId ? (
        <DropdownMenuSub>
          <DropdownMenuSubTrigger
            icon={<Icon.Sliders />}
            label="Edit property"
          />
          <DropdownMenuContent sideOffset={-4} className="w-72">
            <DropdownMenuGroup>
              <RelationConfigItems {...props} />
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenuSub>
      ) : (
        <RelationSetupItem propId={props.propId} />
      ),
    ),
    renderGroupingValue: DefaultGroupingValue,
  };
}
