import type { ReactNode } from "react";

import { useCopyToClipboard } from "@notion-kit/hooks";
import { Icon } from "@notion-kit/icons";
import {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuEmpty,
  DropdownMenuFilter,
  DropdownMenuGroup,
  DropdownMenuInput,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuList,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  MenuFooter,
  toast,
} from "@notion-kit/ui/primitives";
import { KEYBOARD, toDateString } from "@notion-kit/utils";

import { useCodeBlock } from "./code-block-provider";
import { CODE_BLOCK_LANGUAGES, CODE_BLOCK_THEMES } from "./constant";
import { isFormattable } from "./transformers";

interface CodeSubmenuProps {
  label: string;
  icon: ReactNode;
  placeholder: string;
  options: readonly { value: string; label: string }[];
  value: string;
  onValueChange: (value: string) => void;
}
function CodeSubmenu({
  label,
  icon,
  placeholder,
  options,
  value,
  onValueChange,
}: CodeSubmenuProps) {
  return (
    <DropdownMenuFilter autoHighlight="always">
      <DropdownMenuSub>
        <DropdownMenuSubTrigger label={label} icon={icon} />
        <DropdownMenuContent
          side="left"
          className="flex w-60 flex-col overflow-clip"
        >
          <DropdownMenuInput
            aria-label={placeholder}
            placeholder={placeholder}
          />
          <DropdownMenuEmpty>No results</DropdownMenuEmpty>
          <DropdownMenuList>
            <DropdownMenuRadioGroup value={value} onValueChange={onValueChange}>
              <DropdownMenuLabel title={label} />
              {options.map((option) => (
                <DropdownMenuRadioItem key={option.value} {...option} />
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuList>
        </DropdownMenuContent>
      </DropdownMenuSub>
    </DropdownMenuFilter>
  );
}

export function CodeBlockActions() {
  const { state, store, lastEditedBy, readonly, annotatable } = useCodeBlock();
  const annotated = store.lines.size > 0;
  const { copy } = useCopyToClipboard({
    onSuccess: () => toast.success("Code copied to clipboard"),
  });

  return (
    <>
      <DropdownMenuInput
        aria-label="Search actions"
        placeholder="Search actions..."
      />
      <DropdownMenuEmpty>No results</DropdownMenuEmpty>
      <DropdownMenuList>
        <DropdownMenuGroup>
          <DropdownMenuLabel title="Code" />
          {!readonly && (
            <DropdownMenuItem
              label="Caption"
              icon={<Icon.Caption />}
              onClick={() => store.enableCaption()}
            >
              <DropdownMenuShortcut>
                {KEYBOARD.CMD}
                {KEYBOARD.OPTION}M
              </DropdownMenuShortcut>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            label="Copy code"
            icon={<Icon.CopyCode />}
            onClick={() => copy(state.code)}
          />
          <DropdownMenuCheckboxItem
            label="Wrap code"
            icon={<Icon.ArrowTurnDownLeft />}
            checkType="switch"
            checked={state.wrap}
            onCheckedChange={store.toggleWrap}
          />
          {!readonly && (
            <CodeSubmenu
              label="Language"
              icon={<Icon.CurlyBraces />}
              placeholder="Search for a language..."
              options={CODE_BLOCK_LANGUAGES}
              value={state.lang}
              onValueChange={store.setLang}
            />
          )}
          <DropdownMenuCheckboxItem
            label="Line numbers"
            icon={<Icon.Numbers123 />}
            checkType="switch"
            checked={state.lineNumbers}
            onCheckedChange={store.toggleLineNumbers}
          />
          {!readonly && annotatable && annotated && (
            <DropdownMenuItem
              label="Clear all annotations"
              icon={<Icon.Trash />}
              onClick={store.clearAnnotations}
            />
          )}
          {!readonly && isFormattable(state.lang) && (
            <DropdownMenuItem
              label="Format code"
              icon={<Icon.Lightning />}
              disabled={annotated}
              title={
                annotated ? "Clear all annotations to format code" : undefined
              }
              onClick={store.formatCode}
            />
          )}
          <CodeSubmenu
            label="Theme"
            icon={<Icon.EmojiFace />}
            placeholder="Search themes..."
            options={CODE_BLOCK_THEMES}
            value={state.theme}
            onValueChange={store.setTheme}
          />
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <MenuFooter>
          {lastEditedBy && (
            <div className="w-full">Last edited by {lastEditedBy}</div>
          )}
          <div className="w-full">{toDateString(state.ts)}</div>
        </MenuFooter>
      </DropdownMenuList>
    </>
  );
}
