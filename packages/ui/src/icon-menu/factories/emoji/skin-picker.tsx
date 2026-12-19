import { useState } from "react";

import type { PaletteProps } from "@/icon-menu/_components";
import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  TooltipPreset,
} from "@/primitives";

import type { Skin } from "./constants";

type SkinPickerProps = PaletteProps<
  Record<Skin, { emoji: string; name: string }>
>;

export function SkinPicker({ palette, value, onSelect }: SkinPickerProps) {
  const [open, setOpen] = useState(false);
  const selectSkin = (skin: Skin) => {
    setOpen(false);
    onSelect(skin);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <TooltipPreset description="Select skin tone">
        <PopoverTrigger
          render={
            <Button variant="ghost" size="icon-sm" className="text-xl/6">
              {palette[value].emoji}
            </Button>
          }
        />
      </TooltipPreset>
      <PopoverContent className="z-1000 grid w-50 grid-cols-6 gap-0 p-1">
        {Object.entries(palette).map(([id, { emoji, name }]) => (
          <TooltipPreset
            key={id}
            sideOffset={8}
            description={name}
            className="z-1001"
          >
            <Button
              variant="ghost"
              size="icon-md"
              className="p-0 text-2xl"
              onClick={() => selectSkin(id as Skin)}
            >
              {emoji}
            </Button>
          </TooltipPreset>
        ))}
      </PopoverContent>
    </Popover>
  );
}
