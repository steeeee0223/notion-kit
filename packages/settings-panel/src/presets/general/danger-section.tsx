import { useState } from "react";

import { useTranslation } from "@notion-kit/i18n";
import { AlertModal } from "@notion-kit/ui/alert-modal";
import { Button, Dialog, DialogTrigger } from "@notion-kit/ui/primitives";

import { SettingsSection, useScopes } from "@/core";
import { Scope } from "@/lib/types";
import { Content } from "@/presets/_components";
import { useAccount, useWorkspace, useWorkspaceActions } from "@/presets/hooks";
import { DeleteWorkspace } from "@/presets/modals";

export function DangerSection() {
  const scopes = useScopes();
  const { data: account } = useAccount();
  const { data: workspace } = useWorkspace();
  /** i18n */
  const { t } = useTranslation("settings");
  const trans = t("general.danger", { returnObjects: true });
  const modalsTrans = t("general.modals", { returnObjects: true });
  /** handlers */
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { remove, leave } = useWorkspaceActions();

  return (
    <SettingsSection title={trans.title}>
      {scopes.has(Scope.WorkspaceUpdate) ? (
        <>
          <Content
            hint={trans.hint}
            href="https://www.notion.com/help/create-delete-and-switch-workspaces#delete-workspace"
          >
            <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
              <DialogTrigger
                render={
                  <Button variant="soft" color="red" size="sm">
                    {trans.delete}
                  </Button>
                }
              />
              <DeleteWorkspace
                name={workspace.name}
                onSubmit={async () => {
                  await remove(workspace.id);
                  setDeleteOpen(false);
                }}
              />
            </Dialog>
          </Content>
        </>
      ) : (
        <Dialog>
          <Content>
            <DialogTrigger
              render={
                <Button variant="soft" color="red" size="sm">
                  {trans.leave}
                </Button>
              }
            />
          </Content>
          <AlertModal
            {...modalsTrans.leave}
            onTrigger={() => leave(account.id)}
          />
        </Dialog>
      )}
    </SettingsSection>
  );
}
