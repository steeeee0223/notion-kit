import { cn } from "@notion-kit/cn";
import { SelectTrigger, SelectValue } from "@notion-kit/ui/primitives";

import { useCodeBlock } from "./code-block-provider";
import { CODE_BLOCK_LANGUAGES } from "./constant";
import { LangMenu } from "./menus";

interface CodeBlockLangProps {
  className?: string;
}

export function CodeBlockLang({ className }: CodeBlockLangProps) {
  const { state, readonly } = useCodeBlock();

  const langLabel = CODE_BLOCK_LANGUAGES.find(
    (lang) => lang.value === state.lang,
  )?.label;

  return (
    <div
      data-slot="code-block-lang"
      className={cn(
        "absolute inset-s-2 top-2 z-10",
        !readonly &&
          "opacity-0 transition-opacity group-hover/code-block:opacity-100 has-data-popup-open:opacity-100",
        className,
      )}
    >
      {readonly ? (
        <span className="inline-flex h-5 items-center px-1.5 text-xs/tight text-texSec">
          {langLabel}
        </span>
      ) : (
        <LangMenu
          trigger={
            <SelectTrigger aria-label="Languages" variant="ghost" size="xs">
              <SelectValue />
            </SelectTrigger>
          }
        />
      )}
    </div>
  );
}
