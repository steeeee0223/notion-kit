import { useTranslation } from "@notion-kit/i18n";
import { Button, Dialog, DialogTrigger } from "@notion-kit/ui/primitives";

import { SettingsRule, SettingsSection } from "@/core";
import { useAccount } from "@/presets/hooks";
import { LogoutConfirm } from "@/presets/modals";
import { SessionsTable } from "@/presets/tables";

import { useSessions } from "./use-sessions";

export function DevicesSection() {
  /** i18n */
  const { t } = useTranslation("settings", { keyPrefix: "account" });
  const trans = t("devices", { returnObjects: true });
  /** handlers */
  const { data: account } = useAccount();
  const { sessions, revoke, revokeOthers } = useSessions();

  return (
    <SettingsSection title={trans.title}>
      <SettingsRule {...trans.logout}>
        <Dialog>
          <DialogTrigger
            render={
              <Button size="xs" variant="outline:secondary">
                {trans.logout.button}
              </Button>
            }
          />
          <LogoutConfirm
            title="Log out of all devices?"
            description="You will be logged out of all other active sessions on other devices except this one."
            onConfirm={revokeOthers}
          />
        </Dialog>
      </SettingsRule>
      <SessionsTable
        currentSessionId={account.currentSessionId}
        data={sessions}
        onLogout={revoke}
      />
    </SettingsSection>
  );
}
