"use client";

import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectFilter,
  SelectGroup,
  SelectInput,
  SelectItem,
  SelectList,
  SelectTrigger,
  SelectValue,
} from "@notion-kit/ui/primitives";

const cities = [
  { value: "tpe", label: "Taipei" },
  { value: "tyo", label: "Tokyo" },
  { value: "sel", label: "Seoul" },
  { value: "sin", label: "Singapore" },
];

export default function FilterableSelect() {
  return (
    <SelectFilter>
      <Select items={cities} defaultValue="tpe">
        <SelectTrigger aria-label="City" className="w-52">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectInput
            aria-label="Search cities"
            placeholder="Search cities..."
          />
          <SelectEmpty>No cities found.</SelectEmpty>
          <SelectList>
            <SelectGroup>
              {cities.map((city) => (
                <SelectItem key={city.value} {...city} />
              ))}
            </SelectGroup>
          </SelectList>
        </SelectContent>
      </Select>
    </SelectFilter>
  );
}
