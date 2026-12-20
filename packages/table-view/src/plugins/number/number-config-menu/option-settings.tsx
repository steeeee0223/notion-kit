import * as z from "zod/v4/mini";

import type { NumberOptions } from "@notion-kit/table-hook/plugins";
import {
  Input,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
} from "@notion-kit/ui/primitives";
import { COLOR_OPTIONS } from "@notion-kit/utils";

const colorOptions = Object.entries(COLOR_OPTIONS).map(([value, label]) => ({
  value,
  label,
}));

interface OptionSettingsProps {
  options: NumberOptions;
  onUpdate: (options: Partial<NumberOptions>) => void;
}

export function OptionSettings({ options, onUpdate }: OptionSettingsProps) {
  const updateValue = (e: React.FocusEvent<HTMLInputElement>) => {
    const parsed = z.coerce.number().safeParse(e.target.value);
    onUpdate({ divideBy: parsed.success ? parsed.data : options.divideBy });
  };

  return (
    <div className="mx-2.5 mt-3 flex flex-col items-center gap-2 overflow-hidden rounded-sm bg-bacSecTra py-3">
      <div className="flex h-7 w-full items-center gap-4 px-4">
        <div className="flex-[6_1_0] text-sm">Color</div>
        <div className="flex flex-[6_1_0] flex-wrap gap-2">
          <div className="flex w-full justify-end">
            <Select
              items={colorOptions}
              value={options.color}
              onValueChange={(color) => {
                if (color !== null) onUpdate({ color });
              }}
            >
              <SelectTrigger variant="ghost:primary" aria-label="Color select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {colorOptions.map((option) => (
                    <SelectItem key={option.value} {...option} />
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
      <div className="flex h-7 w-full items-center gap-4 px-4">
        <div className="flex-[6_1_0] text-sm">Divide by</div>
        <div className="flex-[6_1_0]">
          <Input
            defaultValue={options.divideBy}
            onBlur={updateValue}
            onKeyDown={(e) => e.stopPropagation()}
          />
        </div>
      </div>
      <div className="flex h-7 w-full items-center gap-4 px-4">
        <div className="flex-[6_1_0] text-sm">Show number</div>
        <div className="flex flex-[6_1_0] justify-end">
          <Switch
            checked={options.showNumber}
            onCheckedChange={(showNumber) => onUpdate({ showNumber })}
          />
        </div>
      </div>
    </div>
  );
}
