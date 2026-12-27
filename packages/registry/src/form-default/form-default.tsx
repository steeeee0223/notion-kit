"use client";

import { useForm } from "react-hook-form";

import {
  Button,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from "@notion-kit/ui/primitives";

export default function PageForm() {
  const form = useForm({ defaultValues: { title: "" } });
  return (
    <Form {...form}>
      <form
        className="flex w-full max-w-sm flex-col gap-3"
        onSubmit={form.handleSubmit(() => form.reset())}
      >
        <FormField
          name="title"
          control={form.control}
          rules={{ required: "Enter a title." }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Page title</FormLabel>
              <FormControl render={<Input {...field} />} />
              <FormDescription>Use a short, descriptive title.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Save</Button>
      </form>
    </Form>
  );
}
