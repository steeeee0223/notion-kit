"use client";

import { useId } from "react";

import { Input, Label } from "@notion-kit/ui/primitives";

export default function TitleLabel() {
  const id = useId();
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor={id}>Page title</Label>
      <Input id={id} placeholder="Untitled" />
    </div>
  );
}
