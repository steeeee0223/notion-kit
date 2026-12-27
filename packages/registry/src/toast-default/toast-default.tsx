"use client";

import { Button, toast } from "@notion-kit/ui/primitives";

export default function SaveNotice() {
  return (
    <Button
      onClick={() =>
        toast.success("Page saved", {
          description: "Your changes are up to date.",
        })
      }
    >
      Show notification
    </Button>
  );
}
