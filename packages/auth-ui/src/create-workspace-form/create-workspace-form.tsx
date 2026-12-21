"use client";

import type { Organization } from "@notion-kit/auth/client";
import { IconBlock } from "@notion-kit/ui/icon-block";
import { IconMenu } from "@notion-kit/ui/icon-menu";
import {
  Button,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  Input,
  Spinner,
} from "@notion-kit/ui/primitives";

import {
  defaultIcon,
  useCreateWorkspaceForm,
} from "./use-create-workspace-form";

interface CreateWorkspaceFormProps {
  onSuccess?: (workspace: Organization) => void;
}

export function CreateWorkspaceForm({ ...props }: CreateWorkspaceFormProps) {
  const { form, submit } = useCreateWorkspaceForm(props);

  return (
    <div className="flex flex-col items-center gap-20">
      <div className="relative flex max-w-130 flex-col text-center">
        <div className="text-[22px] font-semibold text-texPri">
          Give your workspace a name
        </div>
      </div>
      <Form {...form}>
        <form onSubmit={submit} className="w-75 space-y-8">
          <FormField
            control={form.control}
            name="icon"
            render={({ field }) => (
              <FormItem className="flex flex-col items-center">
                <FormControl
                  render={
                    <IconMenu
                      disabled={field.disabled}
                      onSelect={field.onChange}
                      onRemove={() => field.onChange(defaultIcon)}
                      onUpload={(file) =>
                        field.onChange({
                          type: "url",
                          src: URL.createObjectURL(file),
                        })
                      }
                    >
                      <IconBlock icon={field.value} size="lg" />
                    </IconMenu>
                  }
                />
                <FormDescription>Choose or add an icon</FormDescription>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Workspace name</FormLabel>
                <FormControl
                  render={
                    <Input placeholder="Acme Inc." data-size="lg" {...field} />
                  }
                />
                <FormDescription>
                  The name of your company or organization
                </FormDescription>
              </FormItem>
            )}
          />
          <Button
            type="submit"
            variant="solid:blue"
            size="md"
            className="w-full"
            disabled={form.formState.isSubmitting || !form.formState.isValid}
          >
            {form.formState.isSubmitting && <Spinner />}
            Continue
          </Button>
        </form>
      </Form>
    </div>
  );
}
