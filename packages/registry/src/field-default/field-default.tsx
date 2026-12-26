"use client";

import { useId } from "react";

import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Input,
} from "@notion-kit/ui/primitives";

export default function WorkspaceField() {
  const id = useId();
  return (
    <FieldGroup className="max-w-sm">
      <Field>
        <FieldLabel htmlFor={id}>Workspace name</FieldLabel>
        <Input
          id={id}
          aria-describedby={id + "-hint"}
          placeholder="Design team"
        />
        <FieldDescription id={id + "-hint"}>
          Members see this name in the sidebar.
        </FieldDescription>
      </Field>
    </FieldGroup>
  );
}
