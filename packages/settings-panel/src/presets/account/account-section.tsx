import { useRef, useTransition } from "react";
import { useHover } from "usehooks-ts";

import { cn } from "@notion-kit/cn";
import { useInputField } from "@notion-kit/hooks";
import { useTranslation } from "@notion-kit/i18n";
import { Icon } from "@notion-kit/icons";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Input,
  Label,
  TooltipPreset,
} from "@notion-kit/ui/primitives";

import { SettingsSection } from "@/core";
import { useAccount, useAccountActions, useFileActions } from "@/presets/hooks";

export function AccountSection() {
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const avatarRef = useRef<HTMLSpanElement>(null);
  const avatarIsHover = useHover(avatarRef as React.RefObject<HTMLElement>);
  const avatarCancelRef = useRef<HTMLButtonElement>(null);
  const avatarCancelIsHover = useHover(
    avatarCancelRef as React.RefObject<HTMLElement>,
  );
  /** i18n */
  const { t } = useTranslation("settings", { keyPrefix: "account" });
  const trans = t("account", { returnObjects: true });
  /** handlers */
  const { data: account } = useAccount();
  const { updateSync } = useAccountActions();
  const { upload } = useFileActions("avatar");
  const updateAvatar = () => avatarInputRef.current?.click();
  const [isPending, startTransition] = useTransition();
  const removeAvatar = () =>
    startTransition(() => updateSync({ avatarUrl: "" }));
  const uploadAvatar = () =>
    startTransition(async () => {
      const file = avatarInputRef.current?.files?.[0];
      if (file) await upload(file);
    });

  const { props: preferredNameProps } = useInputField({
    id: "preferred-name",
    initialValue: account.preferredName,
    onUpdate: (preferredName) => updateSync({ preferredName }),
    validate: (value) => value.length > 0,
  });

  return (
    <SettingsSection title={trans.title}>
      <div className="flex flex-col">
        <div className="flex items-center">
          <div className="relative">
            <TooltipPreset
              description={
                trans[avatarCancelIsHover ? "remove-photo" : "replace-photo"]
              }
              sideOffset={12}
            >
              <div>
                <Avatar
                  ref={avatarRef}
                  className="size-15"
                  onClick={updateAvatar}
                >
                  <AvatarImage src={account.avatarUrl} />
                  <AvatarFallback className="text-2xl uppercase">
                    {account.preferredName.at(0) ?? ""}
                  </AvatarFallback>
                </Avatar>
                <Button
                  ref={avatarCancelRef}
                  onClick={removeAvatar}
                  variant={null}
                  size="icon-xs"
                  className={cn(
                    "absolute -top-0.5 -right-0.5 z-10 hidden size-auto rounded-full border border-borStrTra bg-bacPri p-1 text-texSec",
                    (avatarIsHover || avatarCancelIsHover) && "block",
                  )}
                  aria-disabled={isPending}
                >
                  <Icon.Close className="size-2 fill-current" />
                </Button>
              </div>
            </TooltipPreset>
            <Input
              type="file"
              ref={avatarInputRef}
              className="hidden"
              accept="image/*"
              onChange={uploadAvatar}
              disabled={isPending}
            />
          </div>
          <div className="ml-5 w-[250px]">
            <Label
              className="mb-1 block text-xs text-texSec"
              htmlFor="preferred-name"
            >
              {trans["preferred-name"]}
            </Label>
            <Input {...preferredNameProps} />
          </div>
        </div>
      </div>
    </SettingsSection>
  );
}
