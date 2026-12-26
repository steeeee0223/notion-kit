"use client";

import { Icon } from "@notion-kit/icons";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@notion-kit/ui/primitives";

export default function Checklist() {
  return (
    <Collapsible>
      <CollapsibleTrigger className="group">
        <Icon.Chevron side="right" className="group-aria-expanded:rotate-90" />
        Release checklist
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="list-disc py-2 pl-8 text-sm">
          <li>Review the changelog</li>
          <li>Publish the docs</li>
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}
