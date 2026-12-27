import type { ReactElement } from "react";

import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectFilter,
  SelectGroup,
  SelectInput,
  SelectItem,
  SelectLabel,
  SelectList,
  SelectTrigger,
  SelectValue,
} from "@notion-kit/ui/primitives";

import { useCodeBlock } from "../code-block-provider";
import { CODE_BLOCK_LANGUAGES, CODE_BLOCK_THEMES } from "../constant";

interface CodeSelectProps {
  trigger?: ReactElement;
  title: string;
  placeholder: string;
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}

function CodeSelect({
  trigger,
  title,
  placeholder,
  options,
  value,
  onChange,
}: CodeSelectProps) {
  return (
    <SelectFilter autoHighlight="always">
      <Select
        items={options}
        value={value}
        onValueChange={(next) => {
          if (next !== null) onChange(next);
        }}
      >
        {trigger ? (
          <SelectTrigger
            aria-label={title}
            nativeButton={false}
            render={trigger}
          />
        ) : (
          <SelectTrigger aria-label={title} variant="ghost" size="xs">
            <SelectValue />
          </SelectTrigger>
        )}
        <SelectContent side={trigger ? "left" : "bottom"} className="w-60">
          <SelectInput aria-label={placeholder} placeholder={placeholder} />
          <SelectEmpty>No results</SelectEmpty>
          <SelectList>
            <SelectGroup>
              <SelectLabel title={title} />
              {options.map((option) => (
                <SelectItem key={option.value} {...option} />
              ))}
            </SelectGroup>
          </SelectList>
        </SelectContent>
      </Select>
    </SelectFilter>
  );
}

export function LangMenu({ trigger }: { trigger?: ReactElement }) {
  const { state, store } = useCodeBlock();
  return (
    <CodeSelect
      trigger={trigger}
      title="Languages"
      placeholder="Search for a language..."
      options={CODE_BLOCK_LANGUAGES}
      value={state.lang}
      onChange={store.setLang}
    />
  );
}

export function ThemeMenu({ trigger }: { trigger: ReactElement }) {
  const { state, store } = useCodeBlock();
  return (
    <CodeSelect
      trigger={trigger}
      title="Themes"
      placeholder="Search themes..."
      options={CODE_BLOCK_THEMES}
      value={state.theme}
      onChange={store.setTheme}
    />
  );
}
