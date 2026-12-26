"use client";

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@notion-kit/ui/primitives";

export default function PreviewLink() {
  return (
    <p className="text-sm">
      See the{" "}
      <HoverCard>
        <HoverCardTrigger href="/docs/components/button" className="underline">
          Button guide
        </HoverCardTrigger>
        <HoverCardContent>
          <strong>Button</strong>
          <p className="text-texSec">
            Compare button variants, sizes and states.
          </p>
        </HoverCardContent>
      </HoverCard>{" "}
      for examples.
    </p>
  );
}
