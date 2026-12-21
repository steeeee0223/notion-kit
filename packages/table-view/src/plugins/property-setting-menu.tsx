import type { ReactNode } from "react";

import {
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
} from "@notion-kit/ui/primitives";

export function PropertySettingMenu<Value extends string>({
  label,
  icon,
  value,
  options,
  onChange,
}: {
  label: string;
  icon?: ReactNode;
  value: Value;
  options: readonly { label: string; value: Value; disabled?: boolean }[];
  onChange: (value: Value) => void;
}) {
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger label={label} icon={icon}>
        <span className="truncate text-texTer">
          {options.find((option) => option.value === value)?.label}
        </span>
      </DropdownMenuSubTrigger>
      <DropdownMenuContent sideOffset={-4} className="w-56">
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {options.map((option) => (
            <DropdownMenuRadioItem
              key={option.value}
              {...option}
              closeOnClick={false}
            />
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenuSub>
  );
}
