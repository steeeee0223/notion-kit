import type { ReactElement } from "react";

import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectFilter,
  SelectFilterHeader,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectList,
} from "@notion-kit/ui/primitives";

import { useCodeBlock } from "../code-block-provider";
import { CODE_BLOCK_LANGUAGES } from "../constant";

export function LangMenu({ trigger }: { trigger: ReactElement }) {
  const { state, store } = useCodeBlock();
  return (
    <SelectFilter autoHighlight="always">
      <Select
        items={CODE_BLOCK_LANGUAGES}
        value={state.lang}
        onValueChange={(lang) => {
          if (lang !== null) store.setLang(lang);
        }}
      >
        {trigger}
        <SelectContent className="w-60">
          <SelectFilterHeader
            aria-label="Search languages"
            placeholder="Search for a language..."
          />
          <SelectEmpty>No results</SelectEmpty>
          <SelectList>
            <SelectGroup>
              <SelectLabel title="Languages" />
              {CODE_BLOCK_LANGUAGES.map((option) => (
                <SelectItem key={option.value} {...option} />
              ))}
            </SelectGroup>
          </SelectList>
        </SelectContent>
      </Select>
    </SelectFilter>
  );
}
