import { useEffect, useState } from "react";

import { useInputField } from "@notion-kit/hooks";
import { Icon } from "@notion-kit/icons";
import type { SelectConfig, SelectSort } from "@notion-kit/table-hook/plugins";
import {
  Button,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  getSortableItemsAfterDrag,
  Input,
  MenuItemAction,
  Sortable,
} from "@notion-kit/ui/primitives";

import type { ConfigMenuRendererProps } from "@/plugins/renderers";

import { OptionItem } from "./option-item";
import { useSelectConfigMenu } from "./use-select-config-menu";

const sortOptions: { label: string; value: SelectSort }[] = [
  { label: "Manual", value: "manual" },
  { label: "Alphabetical", value: "alphabetical" },
  { label: "Reverse alphabetical", value: "reverse-alphabetical" },
];

interface SelectConfigMenuProps extends ConfigMenuRendererProps<SelectConfig> {
  multi?: boolean;
}

export function SelectConfigMenu({
  multi,
  config,
  ...props
}: SelectConfigMenuProps) {
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger icon={<Icon.Sliders />} label="Edit property" />
      <DropdownMenuContent sideOffset={-4} className="w-[250px]">
        <SelectConfigMenuContent multi={multi} config={config} {...props} />
      </DropdownMenuContent>
    </DropdownMenuSub>
  );
}

export function SelectConfigMenuContent({
  multi,
  config,
  ...props
}: SelectConfigMenuProps) {
  const {
    addOption,
    reorderOptions,
    validateOptionName,
    updateOption,
    updateSort,
    deleteOption,
  } = useSelectConfigMenu({ multi, config, ...props });

  const [showInput, setShowInput] = useState(false);
  const nameField = useInputField({
    id: "name",
    initialValue: "",
    validate: validateOptionName,
    onUpdate: (name) => {
      if (name) addOption(name);
      setShowInput(false);
    },
  });
  const toggleInput = () =>
    setShowInput((prev) => {
      if (prev) nameField.reset();
      else nameField.ref.current?.focus();
      return !prev;
    });

  useEffect(() => {
    if (!showInput) return;
    nameField.ref.current?.focus();
  }, [nameField.ref, showInput]);

  return (
    <>
      <DropdownMenuGroup>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger
            icon={<Icon.ArrowUpDown />}
            label="Sort"
            aria-label="Sort options"
          >
            <MenuItemAction className="flex items-center text-texTer">
              {sortOptions.find((o) => o.value === config.sort)?.label}
            </MenuItemAction>
          </DropdownMenuSubTrigger>
          <DropdownMenuContent
            align="start"
            alignOffset={4}
            sideOffset={-4}
            className="w-[250px]"
            finalFocus={false}
          >
            <DropdownMenuRadioGroup
              value={config.sort}
              onValueChange={(value: SelectSort) => updateSort(value)}
            >
              {sortOptions.map((option) => (
                <DropdownMenuRadioItem
                  key={option.value}
                  value={option.value}
                  label={option.label}
                />
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenuSub>
      </DropdownMenuGroup>
      <DropdownMenuGroup>
        <DropdownMenuLabel title="Options" className="relative">
          <Button
            variant="ghost"
            size="icon-2xs"
            className="absolute top-0 right-2"
            onClick={toggleInput}
            aria-label={showInput ? "Close" : "Add"}
          >
            {!showInput ? (
              <Icon.Plus className="size-3.5" />
            ) : (
              <Icon.Close className="size-3.5" />
            )}
          </Button>
        </DropdownMenuLabel>
        {showInput && (
          <div className="mb-2 flex flex-col gap-2 px-3">
            <div className="flex w-full min-w-0 flex-auto items-center select-none">
              <Input {...nameField.props} />
            </div>
            {nameField.error && (
              <div className="text-sm text-redTexAccPri">
                Option already exists.
              </div>
            )}
          </div>
        )}
        <Sortable.Root
          onDragEnd={(e) =>
            reorderOptions(getSortableItemsAfterDrag(config.options.names, e))
          }
        >
          <Sortable.List>
            {config.options.names.map((name, index) => {
              const option = config.options.items[name];
              if (!option) return;
              return (
                <OptionItem
                  key={option.name}
                  option={option}
                  index={index}
                  onUpdate={(data) => updateOption(name, data)}
                  onDelete={() => deleteOption(name)}
                  validateName={validateOptionName}
                />
              );
            })}
          </Sortable.List>
        </Sortable.Root>
      </DropdownMenuGroup>
    </>
  );
}
