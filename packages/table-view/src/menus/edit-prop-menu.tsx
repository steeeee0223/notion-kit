import { Icon } from "@notion-kit/icons";
import { TableViewMenuPage } from "@notion-kit/table-hook";
import type {
  RelationConfig,
  RelationPlugin,
} from "@notion-kit/table-hook/plugins";
import {
  DropdownMenuCheckboxItem,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  MenuItemSelect,
  TooltipPreset,
} from "@notion-kit/ui/primitives";

import { DefaultIcon, MenuHeader, PropMeta } from "@/common";
import {
  isRelationTargetStep,
  NewRelationMenu,
  RelatedToMenu,
  RelationConfigItems,
} from "@/plugins/relation/relation-menus";
import { useTableViewCtx } from "@/table-contexts";

interface EditPropMenuProps {
  propId: string;
}

/**
 * @summary The property editing menu
 *
 * 1. ✅ Type selection
 * 2. 🚧 Type config (relation only)
 * ---
 * 3. ✅ Wrap in view
 * 4. ✅ Hide in view
 * 5. ✅ Duplicate property
 * 6. ✅ Delete property
 */
export function EditPropMenu({ propId }: EditPropMenuProps) {
  const { table, plugins } = useTableViewCtx();

  const info = table.getColumnInfo(propId);
  const uiPlugin = plugins.getUiPlugin(info.type);
  const fixedType = info.type === "title";
  const relationConfig =
    info.type === "relation" ? (info.config as RelationConfig) : undefined;
  // A new relation chooses its data source before the usual settings.
  if (relationConfig && !relationConfig.databaseId) {
    return isRelationTargetStep(table, table.getTableMenuState()) ? (
      <RelatedToMenu propId={propId} />
    ) : (
      <NewRelationMenu propId={propId} />
    );
  }

  // 1. Type selection
  const openTypesMenu = () =>
    table.setTableMenuState({
      open: true,
      page: TableViewMenuPage.ChangePropType,
      id: propId,
    });
  // 3. Wrap in view
  const wrapProp = () => table.toggleColumnWrapped(propId, (v) => !v);
  // 4. Hide in view
  const hideProp = () => table.setColumnInfo(propId, { hidden: true });
  // 5. Duplicate property
  const duplicateProp = () => table.duplicateColumnInfo(propId);
  // 6. Delete property
  const archiveProp = () => table.archiveColumn(propId);

  return (
    <>
      <MenuHeader
        title="Edit property"
        onBack={() =>
          table.setTableMenuState({ open: true, page: TableViewMenuPage.Props })
        }
      />
      <PropMeta propId={propId} type={info.type} />
      <DropdownMenuGroup>
        {fixedType ? (
          <TooltipPreset
            side="left"
            sideOffset={6}
            description="This property's type cannot be changed."
          >
            <DropdownMenuItem
              disabled
              icon={<Icon.ArrowSquarePathUpDown />}
              label="Type"
            >
              <MenuItemSelect>
                <div className="flex items-center truncate">
                  <Icon.LockedFilled className="h-full w-3.5 fill-icon" />
                  <div className="inline-block min-h-1 min-w-1" />
                  <span>{uiPlugin.meta.name}</span>
                </div>
              </MenuItemSelect>
            </DropdownMenuItem>
          </TooltipPreset>
        ) : (
          <>
            <DropdownMenuItem
              closeOnClick={false}
              onClick={openTypesMenu}
              icon={<Icon.ArrowSquarePathUpDown />}
              label="Type"
            >
              <MenuItemSelect>
                <div className="flex truncate">
                  <DefaultIcon type={info.type} className="fill-current" />
                  <div className="inline-block min-h-1 min-w-1" />
                  <span>{uiPlugin.meta.name}</span>
                </div>
              </MenuItemSelect>
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled
              icon={<Icon.PencilLine />}
              label={
                <div className="flex items-center">
                  AI Autofill
                  <div className="ml-1.5 inline-block w-fit self-center rounded-sm bg-blue/10 px-1 py-0.5 text-[11px]/[1.3] font-medium tracking-normal whitespace-nowrap text-blue">
                    New
                  </div>
                </div>
              }
            >
              <MenuItemSelect>
                <div className="flex truncate">Off</div>
              </MenuItemSelect>
            </DropdownMenuItem>
          </>
        )}
        {relationConfig && (
          <RelationConfigItems
            propId={propId}
            config={relationConfig}
            onChange={(config) =>
              table
                .getColumn(propId)
                ?.updateConfig<RelationPlugin>(() => config)
            }
          />
        )}
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuCheckboxItem
          checkType="switch"
          icon={<Icon.ArrowUTurnDownLeft />}
          label="Wrap in view"
          checked={info.wrapped}
          onCheckedChange={wrapProp}
        />
        {info.type !== "title" && (
          <DropdownMenuItem
            onClick={hideProp}
            icon={<Icon.EyeHideInversePadded className="size-6" />}
            label="Hide in view"
          />
        )}
        {!fixedType && info.type !== "id" && (
          <DropdownMenuItem
            onClick={duplicateProp}
            icon={<Icon.Duplicate />}
            label="Duplicate property"
          />
        )}
        {!fixedType && (
          <DropdownMenuItem
            variant="warning"
            onClick={archiveProp}
            icon={<Icon.Trash />}
            label="Delete property"
          />
        )}
      </DropdownMenuGroup>
    </>
  );
}
