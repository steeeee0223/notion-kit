import { useRef, useState } from "react";

import { useTranslation } from "@notion-kit/i18n";
import { Icon } from "@notion-kit/icons";
import {
  Button,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogIcon,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Input,
} from "@notion-kit/ui/primitives";
import { toDateString } from "@notion-kit/utils";

import type { Passkey } from "@/lib/types";
import { usePasskeys } from "@/presets/account/use-passkeys";

export function PasskeysModal() {
  const { t } = useTranslation("settings", {
    keyPrefix: "modals.passkeys",
  });

  const { passkeys, error, isPending, create, update, remove, clearError } =
    usePasskeys();

  return (
    <DialogContent className="w-100">
      <DialogHeader>
        <DialogIcon>
          <Icon.LockShield className="size-8 fill-icoTer" />
        </DialogIcon>
        <DialogTitle>{t("title")}</DialogTitle>
        <DialogDescription>{t("description")}</DialogDescription>
        {error && <div className="text-xs text-redTexAccPri">{t("error")}</div>}
      </DialogHeader>
      {passkeys.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs">{t("active")}</div>
          {passkeys.map((passkey) => (
            <PasskeyCard
              key={passkey.id}
              passkey={passkey}
              onEnterRename={clearError}
              onRename={update}
              onDelete={remove}
            />
          ))}
        </div>
      )}
      <DialogFooter>
        <Button
          type="submit"
          variant="solid"
          size="sm"
          className="w-full"
          onClick={() => create()}
          disabled={isPending}
        >
          {passkeys.length > 0 ? (
            <Icon.Plus className="mr-1.5 size-3.5 fill-current" />
          ) : (
            <Icon.PersonWithKey className="mr-1.5 size-3.5 fill-current" />
          )}
          {t("add")}
        </Button>
        <DialogClose
          render={
            <Button
              type="button"
              size="sm"
              className="w-full"
              disabled={isPending}
            >
              {t("cancel")}
            </Button>
          }
        />
      </DialogFooter>
    </DialogContent>
  );
}

interface PasskeyCardProps {
  passkey: Passkey;
  onEnterRename?: () => void;
  onRename?: (data: { id: string; name: string }) => void;
  onDelete?: (id: string) => void;
}

function PasskeyCard({
  passkey,
  onEnterRename,
  onRename,
  onDelete,
}: PasskeyCardProps) {
  const { t } = useTranslation("settings", { keyPrefix: "modals.passkeys" });

  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(passkey.name);
  const [isEditing, setIsEditing] = useState(false);

  const enterEditName = () => {
    setIsEditing(true);
    onEnterRename?.();
  };
  const saveName = () => {
    if (name !== passkey.name) {
      onRename?.({ id: passkey.id, name });
    }
    setIsEditing(false);
  };

  return (
    <div className="flex h-14 items-center gap-2.5 rounded-sm border border-borPriTra px-4 py-2.5">
      <Icon.Key className="size-8 fill-bluIcoAccPri" />
      <div className="flex min-w-0 flex-col">
        {isEditing ? (
          <Input
            ref={inputRef}
            className="w-[180px]"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={saveName}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              void saveName();
            }}
          />
        ) : (
          <div className="text-sm text-texPri">{name}</div>
        )}
        <div className="text-xs text-texSec">
          {t("created-at", {
            date: toDateString(passkey.createdAt),
          })}
        </div>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-xs"
              className="ml-auto"
              aria-label="More options"
            >
              <Icon.Dots className="fill-icoTer" />
            </Button>
          }
        />
        <DropdownMenuContent
          className="w-[180px]"
          finalFocus={() => {
            if (isEditing) {
              inputRef.current?.focus();
            }
            return false;
          }}
        >
          <DropdownMenuGroup>
            <DropdownMenuItem
              icon={<Icon.PencilLine />}
              label={t("rename")}
              onClick={enterEditName}
            />
            <DropdownMenuItem
              icon={<Icon.Trash />}
              label={t("delete")}
              onClick={() => onDelete?.(passkey.id)}
            />
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
