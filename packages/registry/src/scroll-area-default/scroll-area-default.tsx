"use client";

import { ScrollArea } from "@notion-kit/ui/primitives";

export default function Pages() {
  return (
    <ScrollArea className="h-40 w-64 rounded-md border border-borPriTra">
      <ul className="p-3 text-sm">
        {Array.from({ length: 20 }, (_, index) => (
          <li className="py-1" key={index}>
            Page {index + 1}
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
