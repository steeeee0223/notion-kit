import { Icon } from "@notion-kit/icons";
import { TableViewMenuPage } from "@notion-kit/table-hook";
import type { ColumnInfo } from "@notion-kit/table-hook";
import { IconBlock } from "@notion-kit/ui/icon-block";
import {
  Button,
  DropdownMenuGroup,
  DropdownMenuItem,
  MenuItemAction,
} from "@notion-kit/ui/primitives";

import { DefaultIcon, MenuHeader } from "@/common";
import { useTableViewCtx } from "@/table-contexts";

export function DeletedPropsMenu() {
  const { table } = useTableViewCtx();

  return (
    <>
      <MenuHeader
        title="Deleted properties"
        onBack={() =>
          table.setTableMenuState({ open: true, page: TableViewMenuPage.Props })
        }
      />
      <DropdownMenuGroup>
        {table.getDeletedColumns().map((info) => (
          <PropertyItem
            key={info.id}
            info={info}
            onRestore={() => table.restoreColumn(info.id)}
            onDelete={() => table.deleteColumn(info.id)}
          />
        ))}
      </DropdownMenuGroup>
    </>
  );
}

interface PropertyItemProps {
  info: ColumnInfo;
  onRestore: () => void;
  onDelete: () => void;
}

function PropertyItem({ info, onRestore, onDelete }: PropertyItemProps) {
  return (
    <DropdownMenuItem
      label={info.name}
      icon={
        info.icon ? (
          <IconBlock icon={info.icon} />
        ) : (
          <DefaultIcon type={info.type} />
        )
      }
      closeOnClick={false}
    >
      <MenuItemAction className="flex items-center">
        <Button
          tabIndex={0}
          aria-label={`Restore ${info.name}`}
          variant="ghost"
          color="tertiary"
          size="icon-xs"
          className="p-0 disabled:opacity-40"
          onClick={(e) => {
            e.stopPropagation();
            onRestore();
          }}
        >
          <Icon.Undo className="size-3.5" />
        </Button>
        <Button
          tabIndex={0}
          aria-label={`Delete ${info.name}`}
          variant="ghost"
          color="tertiary"
          size="icon-xs"
          className="disabled:opacity-40"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          <Icon.Trash />
        </Button>
      </MenuItemAction>
    </DropdownMenuItem>
  );
}
