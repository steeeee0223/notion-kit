"use client";

import { useId } from "react";

import { Field, FieldLabel, Textarea } from "@notion-kit/ui/primitives";

export default function Notes() {
  const id = useId();
  return (
    <Field className="max-w-sm">
      <FieldLabel htmlFor={id}>Notes</FieldLabel>
      <Textarea id={id} placeholder="Add a note…" maxLength={500} />
    </Field>
  );
}
