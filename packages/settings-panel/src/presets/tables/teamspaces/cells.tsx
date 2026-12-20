import { useTransition } from "react";

import { useTranslation } from "@notion-kit/i18n";
import { Icon } from "@notion-kit/icons";
import { IconBlock, type IconData } from "@notion-kit/ui/icon-block";
import {
  Button,
  Dialog,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  TooltipPreset,
} from "@notion-kit/ui/primitives";

import type { TeamspacePermission, TeamspaceRole } from "@/lib/types";
import { Avatar, useTeamspacePermissionOptions } from "@/presets/_components";
import { LeaveTeamspace } from "@/presets/modals";
import { TextCell } from "@/presets/tables/common-cells";

interface TeamspaceCellProps {
  name: string;
  icon: IconData;
  memberCount: number;
}

export function TeamspaceCell({ name, icon, memberCount }: TeamspaceCellProps) {
  const { t } = useTranslation("settings", { keyPrefix: "tables" });
  const trans = t("teamspaces", { returnObjects: true });

  return (
    <div className="flex h-14 min-w-[30px] items-center text-sm text-texPri">
      <div className="flex items-center gap-3 overflow-hidden">
        <IconBlock icon={icon} className="size-7 rounded-md p-1 text-xl/6" />
        <div className="flex min-w-0 flex-col">
          <div className="flex">
            <div className="truncate leading-[18px]">{name}</div>
          </div>
          <div className="truncate text-xs text-texSec">
            {memberCount} {trans.members} • {trans.joined}
          </div>
        </div>
      </div>
    </div>
  );
}

interface AccessSelectCellProps {
  workspace: string;
  permission: TeamspacePermission;
  disabled?: boolean;
  onSelect?: (permission: TeamspacePermission) => void | Promise<void>;
}
export function AccessSelectCell({
  workspace,
  permission,
  disabled,
  onSelect,
}: AccessSelectCellProps) {
  const permissionOptions = useTeamspacePermissionOptions(workspace);
  const selected = permissionOptions.find(
    (option) => option.value === permission,
  );

  const [isUpdating, startTransition] = useTransition();
  const select = (permission: TeamspacePermission) => {
    startTransition(() => onSelect?.(permission));
  };

  return (
    <div className="flex items-center px-1">
      {disabled ? (
        <TextCell className="text-center text-sm" value={selected?.label} />
      ) : (
        <Select
          items={permissionOptions}
          onValueChange={(nextValue) => {
            if (nextValue !== null) select(nextValue);
          }}
          value={permission}
          disabled={isUpdating}
        >
          <SelectTrigger className="w-auto">
            <SelectValue>
              {(permission: (typeof permissionOptions)[number]) => (
                <TextCell
                  className="min-w-0 text-sm"
                  value={permission.label}
                />
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent align="center">
            <SelectGroup>
              {permissionOptions.map((option) => (
                <SelectItem key={option.value} {...option} />
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}
    </div>
  );
}

interface OwnersCellProps {
  ownedBy: { name: string; avatarUrl?: string };
  count: number;
}

export function OwnersCell({ ownedBy, count }: OwnersCellProps) {
  return (
    <div className="flex h-14 min-w-15 items-center gap-1.5 overflow-hidden text-sm text-texPri">
      <Avatar src={ownedBy.avatarUrl} fallback={ownedBy.name} />
      <div className="contents">
        <div className="shrink truncate">{ownedBy.name}</div>
        {count > 1 && <div className="shrink-0 text-texSec">+{count - 1}</div>}
      </div>
    </div>
  );
}

interface TeamspaceActionCellProps {
  name: string;
  role?: TeamspaceRole | false;
  onViewDetail?: () => void;
  onLeave?: () => void | Promise<void>;
  onArchive?: () => void | Promise<void>;
}

export function TeamspaceActionCell({
  name,
  role,
  onViewDetail,
  onLeave,
  onArchive,
}: TeamspaceActionCellProps) {
  const { t } = useTranslation("settings", { keyPrefix: "tables.teamspaces" });
  const trans = t("actions", { returnObjects: true });

  const [isArchiving, startTransition] = useTransition();
  const archive = () => startTransition(() => onArchive?.());

  return (
    <DropdownMenu>
      <TooltipPreset description="Teamspace settings and members...">
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-2xs"
              aria-label="More options"
              disabled={isArchiving}
              onClick={(e) => e.stopPropagation()}
            >
              <Icon.Dots />
            </Button>
          }
        />
      </TooltipPreset>
      <DropdownMenuContent className="w-[282px]">
        <DropdownMenuGroup>
          <DropdownMenuItem
            onClick={onViewDetail}
            icon={<Icon.Gear />}
            label={trans.settings}
          />
          {!!role && (
            <>
              <Dialog>
                <DialogTrigger
                  nativeButton={false}
                  render={
                    <DropdownMenuItem
                      variant="error"
                      icon={<Icon.Bye className="size-4" />}
                      label={trans.leave}
                      closeOnClick={false}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                    />
                  }
                />
                <LeaveTeamspace name={name} onLeave={onLeave} />
              </Dialog>
              <DropdownMenuItem
                variant="error"
                onClick={archive}
                disabled={role !== "owner"}
                icon={<Icon.ArchiveBox />}
                label={trans.archive}
              />
            </>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const teamspaceRoles = {
  owner: {
    label: "Teamspace owner",
    description:
      "Can edit teamspace settings and full access to teamspace pages.",
  },
  member: {
    label: "Teamspace member",
    description:
      "Cannot edit teamspace settings and can access teamspace pages.",
  },
};

interface TeamMemberActionCellProps {
  role: TeamspaceRole;
  onUpdate?: (role: TeamspaceRole) => void | Promise<void>;
  onRemove?: () => void | Promise<void>;
}

export function TeamMemberActionCell({
  role,
  onUpdate,
  onRemove,
}: TeamMemberActionCellProps) {
  const { t } = useTranslation("settings", { keyPrefix: "tables.teamspaces" });

  const [isPending, startTransition] = useTransition();
  const update = (role: TeamspaceRole) =>
    startTransition(() => onUpdate?.(role));
  const remove = () => startTransition(() => onRemove?.());

  return (
    <DropdownMenu>
      <TooltipPreset description="Teamspace settings and members...">
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              color="tertiary"
              size="xs"
              disabled={isPending}
            >
              <span className="text-texPri">
                {t(`roles.${role}.label`, {
                  defaultValue: teamspaceRoles[role].label,
                })}
              </span>
              <Icon.Chevron side="down" className="size-2.5" />
            </Button>
          }
        />
      </TooltipPreset>
      <DropdownMenuContent className="w-[288px]">
        <DropdownMenuGroup>
          {Object.entries(teamspaceRoles).map(
            ([key, { label, description }]) => (
              <DropdownMenuCheckboxItem
                key={key}
                disabled={role === "member"}
                checked={role === key}
                onClick={() => update(key as TeamspaceRole)}
                label={t(`roles.${key}.label`, {
                  defaultValue: label,
                })}
                desc={t(`roles.${key}.description`, {
                  defaultValue: description,
                })}
              />
            ),
          )}
          <DropdownMenuItem
            variant="error"
            onClick={remove}
            label={t("actions.remove")}
          />
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
