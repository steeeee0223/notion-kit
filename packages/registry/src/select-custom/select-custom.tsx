"use client";

import type { ComponentProps } from "react";

import { Icon } from "@notion-kit/icons";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@notion-kit/ui/primitives";

const options = [
  {
    value: "on",
    icon: <Icon.ArrowUp className="size-5" />,
    label: "Ascending",
    description: "Sort ascending",
  },
  {
    value: "off",
    icon: <Icon.ArrowDown className="size-5" />,
    label: "Descending",
    description: "Sort descending",
  },
] as const;

type Props = Pick<ComponentProps<typeof SelectTrigger>, "variant" | "size">;

export default function Custom({
  variant = "outline:secondary",
  size = "sm",
}: Props) {
  return (
    <Select items={options} defaultValue="on">
      <SelectTrigger
        aria-label="Sort direction"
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
              icon={option.icon}
              desc={option.description}
            />
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
