import React from "react";
import { Shuffle } from "lucide-react";

import {
  AutocompleteInput,
  Button,
  MenuHeader,
  TooltipPreset,
} from "@/primitives";

interface MenuSearchBarProps {
  onRandomSelect: () => void;
  Palette: React.ReactNode;
}

export function MenuSearchBar({ onRandomSelect, Palette }: MenuSearchBarProps) {
  return (
    <MenuHeader>
      <AutocompleteInput
        className="flex-1"
        onKeyDown={(e) => e.stopPropagation()}
        aria-label="Filter icons"
        placeholder="Filter..."
      />
      <TooltipPreset description="Random">
        <Button size="icon-sm" aria-label="Random" onClick={onRandomSelect}>
          <Shuffle size={16} />
        </Button>
      </TooltipPreset>
      {Palette}
    </MenuHeader>
  );
}
