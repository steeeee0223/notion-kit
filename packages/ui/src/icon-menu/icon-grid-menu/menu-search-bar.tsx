import React from "react";
import { Shuffle } from "lucide-react";

import { AutocompleteInput, Button, TooltipPreset } from "@/primitives";

interface MenuSearchBarProps {
  onRandomSelect: () => void;
  Palette: React.ReactNode;
}

export function MenuSearchBar({ onRandomSelect, Palette }: MenuSearchBarProps) {
  return (
    <div className="flex items-center gap-1.5 px-3 pt-3 pb-2 [&>[data-slot=autocomplete-input-wrapper]]:p-0">
      <AutocompleteInput
        onKeyDown={(e) => e.stopPropagation()}
        placeholder="Filter..."
      />
      <TooltipPreset description="Random">
        <Button size="icon-sm" aria-label="Random" onClick={onRandomSelect}>
          <Shuffle size={16} />
        </Button>
      </TooltipPreset>
      {Palette}
    </div>
  );
}
