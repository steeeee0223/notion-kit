"use client";

import {
  Button,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@notion-kit/ui/primitives";

export default function PageInfo() {
  return (
    <Popover>
      <PopoverTrigger render={<Button />}>Page info</PopoverTrigger>
      <PopoverContent className="p-3 text-sm" aria-label="Page info">
        <p>Edited by Ada yesterday.</p>
        <PopoverClose className="absolute top-3 right-3" />
      </PopoverContent>
    </Popover>
  );
}
