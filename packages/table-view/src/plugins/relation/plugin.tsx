import { Icon } from "@notion-kit/icons";
import type { RelationPlugin } from "@notion-kit/table-hook/plugins";
import {
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
} from "@notion-kit/ui/primitives";

import { useTableViewCtx } from "@/table-contexts";

import { PropertyEditorCell, propertyMetadata } from "../property-cell";
import { ReferenceTags } from "../reference-picker";
import type { TableUiPlugin } from "../registry";
import { createCellRenderer, createConfigMenuRenderer } from "../renderers";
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
        isEmpty={props.data.length === 0}
        value={
          <ReferenceTags references={props.data} wrapped={props.wrapped} />
        }
        renderEditor={(close) => <RelationEditor {...props} close={close} />}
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
