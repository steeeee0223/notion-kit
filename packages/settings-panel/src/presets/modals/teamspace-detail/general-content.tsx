import { useTranslation } from "@notion-kit/i18n";
import { Icon } from "@notion-kit/icons";
import { IconBlock, type IconData } from "@notion-kit/ui/icon-block";
import {
  Button,
  Dialog,
  DialogTrigger,
  MenuItemAction,
  Separator,
} from "@notion-kit/ui/primitives";

import type { TeamspacePermission as Permission } from "@/lib/types";
import {
  HintButton,
  TeamspacePermission,
  useTeamspacePermissionOptions,
} from "@/presets/_components";

import { LeaveTeamspace } from "../leave-teamspace";
import { Card, Tab, Title } from "./common";

interface GeneralContentProps {
  workspace: string;
  teamspace: {
    name: string;
    icon: IconData;
    description?: string;
    permission: Permission;
  };
  onTabChange: (tab: Tab) => void;
  onLeave?: () => void | Promise<void>;
}

export function GeneralContent({
  workspace,
  teamspace,
  onTabChange,
  onLeave,
}: GeneralContentProps) {
  const { t } = useTranslation("settings", {
    keyPrefix: "modals.teamspace-detail.general",
  });
  const options = useTeamspacePermissionOptions(workspace);
  const permission = options.find(
    (option) => option.value === teamspace.permission,
  )!;

  return (
    <div className="space-y-5">
      <section>
        <Title title={t("details-title")} />
        <Card className="flex flex-col">
          <div className="py-2">
            <div className="truncate text-xs text-texSec">{t("icon-name")}</div>
            <div className="flex items-center gap-2">
              <IconBlock icon={teamspace.icon} />
              <div className="truncate text-sm text-texPri">
                {teamspace.name}
              </div>
            </div>
          </div>
          <Separator />
          <div className="py-2">
            <div className="truncate text-xs text-texSec">
              {t("description")}
            </div>
            {teamspace.description ? (
              <div className="truncate text-sm text-texPri">
                {teamspace.description}
              </div>
            ) : (
              <div className="text-sm text-texSec">{t("no-description")}</div>
            )}
          </div>
        </Card>
      </section>
      <section>
        <Title title={t("permissions-title")} />
        <Card
          role="button"
          tabIndex={-1}
          className="flex flex-col hover:bg-butHovBac"
          onClick={() => onTabChange(Tab.Members)}
        >
          <TeamspacePermission
            className="mx-0 h-11 px-0 hover:bg-transparent"
            {...permission}
          >
            <MenuItemAction>
              <Icon.Chevron side="right" className="size-3 fill-icoPri/30" />
            </MenuItemAction>
          </TeamspacePermission>
        </Card>
      </section>
      <section>
        <Title title={t("danger-zone-title")} />
        <Card className="mb-2.5 flex flex-col hover:bg-redBacAccPri/10">
          <Dialog>
            <DialogTrigger
              render={
                <Button
                  tabIndex={-1}
                  variant={null}
                  size={null}
                  className="h-11 w-full min-w-0 shrink-0 justify-normal gap-3.5 py-2 text-sm/tight text-redTexAccPri hover:bg-transparent"
                >
                  <Icon.ArrowLineRight className="size-5 fill-current" />
                  <div className="flex flex-col items-start">
                    <div className="truncate text-sm/5 text-redTexAccPri">
                      {t("leave")}
                    </div>
                    <div className="overflow-hidden text-xs text-ellipsis whitespace-normal text-texSec">
                      {t("leave-description")}
                    </div>
                  </div>
                </Button>
              }
            />
            <LeaveTeamspace name={teamspace.name} onLeave={onLeave} />
          </Dialog>
        </Card>
        <HintButton
          icon="help"
          label={t("learn-more")}
          href="https://www.notion.com/help/guides/teamspaces-give-teams-home-for-important-work"
        />
      </section>
    </div>
  );
}
