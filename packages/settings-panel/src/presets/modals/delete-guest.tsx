import { useTransition } from "react";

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
  Spinner,
} from "@notion-kit/ui/primitives";

interface DeleteGuestProps {
  name: string;
  onDelete?: () => void;
}

export function DeleteGuest({ name, onDelete }: DeleteGuestProps) {
  const { t } = useTranslation("settings", {
    keyPrefix: "modals.delete-guest",
  });

  const [loading, startTransition] = useTransition();
  const onRemove = () => startTransition(() => onDelete?.());

  return (
    <DialogContent className="w-75">
      <DialogHeader>
        <DialogIcon>
          <Icon.UserX className="size-9 fill-icoTer" />
        </DialogIcon>
        <DialogTitle typography="h2">{t("title", { name })}</DialogTitle>
      </DialogHeader>
      <DialogDescription className="text-texTer">
        {t("description")}
      </DialogDescription>
      <DialogFooter>
        <Button
          onClick={onRemove}
          variant="solid"
          color="red"
          size="sm"
          className="w-full font-semibold"
        >
          {t("remove")}
          {loading && <Spinner />}
        </Button>
        <DialogClose
          render={
            <Button variant="ghost" className="w-fit">
              {t("cancel")}
            </Button>
          }
        />
      </DialogFooter>
    </DialogContent>
  );
}
