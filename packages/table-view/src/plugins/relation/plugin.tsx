import { Icon } from "@notion-kit/icons";
import { getRelatedDatabase } from "@notion-kit/table-hook";
import {
  referenceLabel,
  type PropertyReference,
  type RelationConfig,
  type RelationPlugin,
} from "@notion-kit/table-hook/plugins";
import {
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
} from "@notion-kit/ui/primitives";

import { BulkEditorPopover } from "@/common/bulk-edit/bulk-editor";
import { useRelatedDatabases, useTableViewCtx } from "@/table-contexts";

import {
  PropertyCellValues,
  PropertyEditorCell,
  propertyMetadata,
} from "../property-cell";
import {
  getReferenceRowIcons,
  ReferenceLabel,
  ReferenceRowIcon,
} from "../reference-label";
import type { TableUiPlugin } from "../registry";
import {
  createBulkEditorRenderer,
  createCellRenderer,
  createConfigMenuRenderer,
  type CellRendererProps,
} from "../renderers";
import { DefaultGroupingValue } from "../utils";
import { RelationEditor } from "./relation-editor";
import { openRelationSetup, RelationConfigItems } from "./relation-menus";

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

function RelationCell(
  props: CellRendererProps<PropertyReference[], RelationConfig>,
) {
  const { local, propertySources } = useRelatedDatabases();
  const target = getRelatedDatabase(
    props.config.databaseId,
    local,
    propertySources,
  );
  const icons = getReferenceRowIcons(target?.rows);

  return (
    <PropertyEditorCell
      cell={props}
      isEmpty={props.data.length === 0}
      value={
        <PropertyCellValues wrapped={props.wrapped}>
          {props.data.map((reference) => (
            <ReferenceLabel
              key={reference.id}
              name={referenceLabel(reference)}
              icon={<ReferenceRowIcon icon={icons?.get(reference.id)} />}
            />
          ))}
        </PropertyCellValues>
      }
      renderEditor={(close) => <RelationEditor {...props} close={close} />}
    />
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
      <RelationCell {...props} />
    )),
    renderBulkEditor: createBulkEditorRenderer<RelationPlugin>((props) => (
      <BulkEditorPopover {...props} initialData={props.data}>
        {(data, onChange) => (
          <RelationEditor
            propId={props.propId}
            config={props.config}
            data={data}
            onChange={onChange}
          />
        )}
      </BulkEditorPopover>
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
