"use client";

import { useCopyToClipboard } from "@notion-kit/hooks";
import { useTranslation } from "@notion-kit/i18n";
import { TextLink, toast, TooltipPreset } from "@notion-kit/ui/primitives";

import { SettingsRule, SettingsSection } from "../../core";
import { useWorkspace } from "../hooks";

export function SetupSection() {
  const { data: workspace } = useWorkspace();
  /** i18n */
  const { t } = useTranslation("settings");
  const trans = t("identity.setup", { returnObjects: true });
  /** Handlers */
  const { copy } = useCopyToClipboard({
    onSuccess: () => toast.success("Copied property to clipboard"),
  });

  return (
    <SettingsSection title={trans.title}>
      <SettingsRule title="" description={trans["workspace-id"].description}>
        <TooltipPreset
          description={trans["workspace-id"].tooltip}
          side="top"
          sideOffset={15}
          align="center"
        >
          <div className="min-w-max px-15 text-xs/4 text-texSec">
            <TextLink onClick={() => copy(workspace.id)}>
              {workspace.id}
            </TextLink>
          </div>
        </TooltipPreset>
      </SettingsRule>
    </SettingsSection>
  );
}
