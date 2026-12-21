import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod/v4";

import { useTranslation } from "@notion-kit/i18n";
import { IconObject } from "@notion-kit/schemas";
import { IconBlock } from "@notion-kit/ui/icon-block";
import { IconMenu } from "@notion-kit/ui/icon-menu";
import {
  Button,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  Input,
  Label,
  Spinner,
  Textarea,
} from "@notion-kit/ui/primitives";

import { HintButton } from "@/presets/_components";

import { PermissionSelect } from "./permission-select";

const createTeamspaceSchema = z.object({
  name: z.string().min(1),
  icon: IconObject,
  description: z.string().max(500).optional(),
  permission: z.enum(["default", "open", "closed", "private"]),
});
type CreateTeamspaceSchema = z.infer<typeof createTeamspaceSchema>;

interface CreateTeamspaceProps {
  workspace: string;
  onClose?: () => void;
  onSubmit?: (values: CreateTeamspaceSchema) => Promise<void>;
}

export function CreateTeamspace({
  workspace,
  onClose,
  onSubmit,
}: CreateTeamspaceProps) {
  const { t } = useTranslation("settings", {
    keyPrefix: "modals.create-teamspace",
  });

  const form = useForm<CreateTeamspaceSchema>({
    resolver: zodResolver(createTeamspaceSchema),
    defaultValues: {
      name: "",
      icon: { type: "text", src: "T" },
      permission: "open",
    },
  });
  const { formState, handleSubmit } = form;
  const submit = handleSubmit(async (values) => {
    await onSubmit?.(values);
    onClose?.();
  });

  return (
    <DialogContent
      className="w-120 p-6 select-none"
      onClick={(e) => e.stopPropagation()}
    >
      <DialogHeader className="items-start">
        <DialogTitle typography="h2">{t("title")}</DialogTitle>
        <DialogDescription typography="desc" className="text-start">
          {t("description")}
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={submit} className="space-y-3">
          <div className="flex flex-col gap-1">
            <Label>{t("icon-name")}</Label>
            <div className="flex items-center gap-2">
              <FormField
                control={form.control}
                name="icon"
                render={({ field }) => (
                  <FormItem className="w-auto shrink-0 flex-col items-center">
                    <FormControl
                      render={
                        <IconMenu
                          disabled={field.disabled}
                          onSelect={field.onChange}
                          onRemove={() =>
                            field.onChange({ type: "text", src: "T" })
                          }
                          onUpload={(file) =>
                            field.onChange({
                              type: "url",
                              src: URL.createObjectURL(file),
                            })
                          }
                        >
                          <IconBlock icon={field.value} size="sm" />
                        </IconMenu>
                      }
                    />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="min-w-0 flex-1">
                    <FormControl
                      render={
                        <Input
                          data-size="lg"
                          placeholder={t("name-placeholder")}
                          {...field}
                        />
                      }
                    />
                  </FormItem>
                )}
              />
            </div>
          </div>
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("description-label")}</FormLabel>
                <FormControl
                  render={
                    <Textarea
                      placeholder={t("description-placeholder")}
                      {...field}
                    />
                  }
                />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="permission"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("permissions")}</FormLabel>
                <FormControl
                  render={<PermissionSelect workspace={workspace} {...field} />}
                />
              </FormItem>
            )}
          />
          <DialogFooter className="flex-row justify-between">
            <HintButton
              icon="help"
              label={t("learn-more")}
              href="https://www.notion.com/help/guides/teamspaces-give-teams-home-for-important-work"
            />
            <Button
              type="submit"
              variant="solid:blue"
              size="md"
              disabled={formState.isSubmitting || !formState.isValid}
            >
              {formState.isSubmitting && <Spinner />}
              {t("submit")}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
}
