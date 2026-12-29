import * as React from "react";
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete";

import { cn } from "@notion-kit/cn";
import { Icon } from "@notion-kit/icons";

import { CloseButton } from "./button";
import { inputFieldClassName, popup, positioner } from "./design";
import * as _Icon from "./icons";
import {
  MenuContent,
  MenuGroup,
  MenuHeader,
  MenuInput,
  MenuItem,
  MenuLabel,
  MenuList,
} from "./menu";
import { Separator } from "./separator";

type AutocompleteRootProps<ItemValue = string> =
  AutocompletePrimitive.Root.Props<ItemValue>;

const Autocomplete: typeof AutocompletePrimitive.Root = <ItemValue,>(
  props: AutocompleteRootProps<ItemValue>,
) => {
  // Forward both grouped and flat items after Base UI's public overloads infer ItemValue.
  const Root = AutocompletePrimitive.Root as React.ComponentType<
    AutocompleteRootProps<ItemValue>
  >;
  if (props.inline) {
    return (
      <Root {...props} open={props.open ?? true}>
        <MenuContent>{props.children}</MenuContent>
      </Root>
    );
  }

  return <Root {...props} />;
};

function AutocompleteInputGroup({
  className,
  ...props
}: AutocompletePrimitive.InputGroup.Props) {
  return (
    <AutocompletePrimitive.InputGroup
      data-slot="autocomplete-input-group"
      className={cn("flex min-w-0 items-center", className)}
      {...props}
    />
  );
}

type AutocompleteInputProps = AutocompletePrimitive.Input.Props & {
  variant?: "default" | "flat";
};

function AutocompleteInput({
  className,
  variant,
  ...props
}: AutocompleteInputProps) {
  return (
    <MenuInput variant={variant} className={cn(className)}>
      <div className="mr-1.5">
        <_Icon.Search />
      </div>
      <AutocompletePrimitive.Input
        data-slot="autocomplete-input"
        className={inputFieldClassName}
        {...props}
      />
      <AutocompletePrimitive.Clear
        data-slot="autocomplete-clear"
        aria-label="Clear input"
        render={
          <CloseButton>
            <_Icon.Clear />
          </CloseButton>
        }
      />
    </MenuInput>
  );
}

function AutocompleteFilterHeader(
  props: Omit<AutocompleteInputProps, "variant">,
) {
  return (
    <MenuHeader>
      <AutocompleteInput {...props} />
    </MenuHeader>
  );
}

function AutocompleteTrigger({
  className,
  children,
  ...props
}: AutocompletePrimitive.Trigger.Props) {
  return (
    <AutocompletePrimitive.Trigger
      data-slot="autocomplete-trigger"
      className={cn(
        "inline-flex items-center justify-center text-texTer outline-none",
        className,
      )}
      {...props}
    >
      {children ?? (
        <Icon.Chevron side="down" className="size-3.5 fill-icoTer" />
      )}
    </AutocompletePrimitive.Trigger>
  );
}

type AutocompletePositionerProps = Pick<
  AutocompletePrimitive.Positioner.Props,
  | "align"
  | "alignOffset"
  | "anchor"
  | "collisionPadding"
  | "side"
  | "sideOffset"
>;

type AutocompleteContentProps = AutocompletePrimitive.Popup.Props &
  AutocompletePositionerProps;

function AutocompleteContent({
  className,
  align = "start",
  side = "bottom",
  sideOffset = 4,
  alignOffset,
  anchor,
  collisionPadding,
  style,
  ...props
}: AutocompleteContentProps) {
  return (
    <AutocompletePrimitive.Portal>
      <AutocompletePrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        collisionPadding={collisionPadding}
        side={side}
        sideOffset={sideOffset}
        className={cn(positioner())}
      >
        <AutocompletePrimitive.Popup
          data-slot="autocomplete-content"
          data-variant="floating"
          style={style}
          className={cn(popup({ type: "autocomplete" }), className)}
          {...props}
        />
      </AutocompletePrimitive.Positioner>
    </AutocompletePrimitive.Portal>
  );
}

function AutocompleteList({ ...props }: AutocompletePrimitive.List.Props) {
  return (
    <AutocompletePrimitive.List
      data-slot="autocomplete-list"
      render={<MenuList />}
      {...props}
    />
  );
}

function AutocompleteRow({
  className,
  ...props
}: AutocompletePrimitive.Row.Props) {
  return (
    <AutocompletePrimitive.Row
      data-slot="autocomplete-row"
      className={cn("flex px-3", className)}
      {...props}
    />
  );
}

const useAutocompleteFilteredItems = AutocompletePrimitive.useFilteredItems;

function AutocompleteGroup({
  className,
  ...props
}: AutocompletePrimitive.Group.Props) {
  return (
    <AutocompletePrimitive.Group
      data-slot="autocomplete-group"
      render={<MenuGroup />}
      className={cn("h-full overflow-auto", className)}
      {...props}
    />
  );
}

interface AutocompleteLabelProps extends Omit<
  AutocompletePrimitive.GroupLabel.Props,
  "title"
> {
  title: React.ReactNode;
}

function AutocompleteLabel({ title, ...props }: AutocompleteLabelProps) {
  return (
    <AutocompletePrimitive.GroupLabel
      data-slot="autocomplete-label"
      render={<MenuLabel title={title} />}
      {...props}
    />
  );
}

type AutocompleteItemVisualProps = Pick<
  React.ComponentProps<typeof MenuItem>,
  "className" | "desc" | "icon" | "label" | "variant"
>;

interface AutocompleteItemProps<ItemValue = string>
  extends
    Omit<AutocompletePrimitive.Item.Props, "className" | "value">,
    AutocompleteItemVisualProps {
  value?: ItemValue;
}

function AutocompleteItem<ItemValue = string>({
  className,
  value,
  icon,
  label,
  desc,
  variant,
  ...props
}: AutocompleteItemProps<ItemValue>) {
  return (
    <AutocompletePrimitive.Item
      data-slot="autocomplete-item"
      value={value}
      render={
        <MenuItem
          className={className}
          icon={icon}
          label={label ?? String(value)}
          desc={desc}
          variant={variant}
        />
      }
      {...props}
    />
  );
}

function AutocompleteSeparator({
  ...props
}: AutocompletePrimitive.Separator.Props) {
  return (
    <AutocompletePrimitive.Separator
      data-slot="autocomplete-separator"
      render={<Separator />}
      {...props}
    />
  );
}

function AutocompleteEmpty({
  className,
  ...props
}: AutocompletePrimitive.Empty.Props) {
  return (
    <AutocompletePrimitive.Empty
      data-slot="autocomplete-empty"
      className={cn(
        "flex min-h-7 items-center p-2 text-sm/tight text-texSec select-none empty:hidden",
        className,
      )}
      {...props}
    />
  );
}

function AutocompleteStatus({
  className,
  ...props
}: AutocompletePrimitive.Status.Props) {
  return (
    <AutocompletePrimitive.Status
      data-slot="autocomplete-status"
      className={cn("px-3 py-1 text-xs text-texTer", className)}
      {...props}
    />
  );
}

function AutocompleteCollection({
  ...props
}: AutocompletePrimitive.Collection.Props) {
  return (
    <AutocompletePrimitive.Collection
      data-slot="autocomplete-collection"
      {...props}
    />
  );
}

export {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteFilterHeader,
  AutocompleteInput,
  AutocompleteInputGroup,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompleteList,
  AutocompleteRow,
  AutocompleteSeparator,
  AutocompleteStatus,
  AutocompleteTrigger,
  useAutocompleteFilteredItems,
};
export type {
  AutocompleteInputProps,
  AutocompleteContentProps,
  AutocompleteItemProps,
  AutocompleteLabelProps,
  AutocompleteRootProps,
};
