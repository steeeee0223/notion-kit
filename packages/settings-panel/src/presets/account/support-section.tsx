import { useState } from "react";

import { useTranslation } from "@notion-kit/i18n";
import { Icon } from "@notion-kit/icons";
import {
  Button,
  Dialog,
  DialogTrigger,
  Switch,
} from "@notion-kit/ui/primitives";

import { SettingsRule, SettingsSection } from "@/core";
import { useAccount, useAccountActions } from "@/presets/hooks";
import { DeleteAccount } from "@/presets/modals";

export function SupportSection() {
  /** i18n */
  const { t } = useTranslation("settings", { keyPrefix: "account" });
  const trans = t("support", { returnObjects: true });
  /** handlers */
  const { data: account } = useAccount();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { remove } = useAccountActions();

  return (
    <SettingsSection title={trans.title}>
      <SettingsRule {...trans.support}>
        <Switch size="sm" />
      </SettingsRule>
      <SettingsRule
        {...trans.delete}
        className="**:data-[slot=settings-rule-title]:text-redTexAccPri"
      >
        <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <DialogTrigger
            render={
              <Button
                variant="ghost"
                size="icon-2xs"
                aria-label={trans.delete.title}
              >
                <Icon.Chevron side="right" className="size-3 fill-icoPri/35" />
              </Button>
            }
          />
          <DeleteAccount
            email={account.email}
            onSubmit={async (email) => {
              await remove({ accountId: account.id, email });
              setDeleteOpen(false);
            }}
          />
        </Dialog>
      </SettingsRule>
    </SettingsSection>
  );
}
