import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod/v4";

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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  Input,
} from "@notion-kit/ui/primitives";

const workspaceSchema = z.object({
  name: z.string(),
});
type WorkspaceSchema = z.infer<typeof workspaceSchema>;

interface DeleteWorkspaceProps {
  name: string;
  onSubmit?: (name: string) => void | Promise<void>;
}

export function DeleteWorkspace({ name, onSubmit }: DeleteWorkspaceProps) {
  const { t } = useTranslation("settings", {
    keyPrefix: "modals.delete-workspace",
  });

  const form = useForm<WorkspaceSchema>({
    resolver: zodResolver(workspaceSchema),
    defaultValues: { name: "" },
  });

  const submit = async (value: WorkspaceSchema) => {
    if (value.name === name) {
      await onSubmit?.(name);
    } else {
      form.reset();
    }
  };

  return (
    <DialogContent className="w-105 p-5">
      <DialogHeader>
        <DialogIcon>
          <Icon.ExclamationMarkCircled className="size-9 fill-redIcoAccPri" />
        </DialogIcon>
        <DialogTitle typography="h2">{t("title")}</DialogTitle>
        <DialogDescription>{t("description")}</DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormControl
                  render={
                    <Input placeholder={name} {...field} data-size="lg" />
                  }
                />
              </FormItem>
            )}
          />
          {form.formState.errors.name && (
            <FormMessage>{t("validation", { name })}</FormMessage>
          )}
          <DialogFooter>
            <Button
              type="submit"
              variant="solid"
              color="red"
              size="sm"
              className="w-full"
              disabled={form.formState.isSubmitting}
            >
              {t("delete")}
            </Button>
            <DialogClose
              render={
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-fit"
                  disabled={form.formState.isSubmitting}
                >
                  {t("cancel")}
                </Button>
              }
            />
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
}
