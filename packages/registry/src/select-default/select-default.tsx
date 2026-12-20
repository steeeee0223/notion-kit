"use client";

import { type ComponentProps, useState } from "react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@notion-kit/ui/primitives";

const options = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

type Props = Pick<ComponentProps<typeof SelectTrigger>, "variant" | "size">;

export default function Default({
  variant = "outline",
  size = "sm",
}: Props) {
  const [value, setValue] = useState("light");

  return (
    <Select
      items={options}
      value={value}
      onValueChange={(nextValue) => {
        if (nextValue !== null) setValue(nextValue);
      }}
    >
      <SelectTrigger
        aria-label="Theme"
        variant={variant}
        size={size}
        className="w-fit"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              label={option.label}
            />
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
