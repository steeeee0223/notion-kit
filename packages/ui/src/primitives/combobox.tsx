import * as React from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";

import { cn } from "@notion-kit/cn";
import { Icon } from "@notion-kit/icons";

import { Badge } from "./badge";
import { Button, CloseButton } from "./button";
import { popup, positioner } from "./design";
import * as _Icon from "./icons";
import {
  MenuGroup,
  MenuHeader,
  MenuInput,
  MenuItem,
  MenuItemCheck,
  MenuLabel,
  MenuList,
} from "./menu";
import { Separator } from "./separator";

const comboboxInputClassName =
  "flex-1 bg-transparent outline-hidden placeholder:text-texTer disabled:cursor-not-allowed";

function Combobox<
  Value,
  Multiple extends boolean | undefined = false,
  Item = Value,
>(props: ComboboxPrimitive.Root.Props<Value, Multiple, Item>) {
  return <ComboboxPrimitive.Root {...props} />;
}

Combobox.createItems = ComboboxPrimitive.createItems;

function ComboboxValue({ ...props }: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />;
}

function ComboboxTrigger({
  className,
  children,
  ...props
}: ComboboxPrimitive.Trigger.Props) {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      className={cn(
        "inline-flex items-center justify-center text-texTer outline-none",
        className,
      )}
      {...props}
    >
      {children ?? (
        <Icon.Chevron side="down" className="size-3.5 fill-icoTer" />
      )}
    </ComboboxPrimitive.Trigger>
  );
}

function ComboboxClear({ ...props }: ComboboxPrimitive.Clear.Props) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      aria-label="Clear input"
      render={
        <CloseButton>
          <_Icon.Clear />
        </CloseButton>
      }
      {...props}
    />
  );
}

function ComboboxInput({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof ComboboxPrimitive.Input>) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-input"
      className={cn(comboboxInputClassName, className)}
      {...props}
    />
  );
}

type ComboboxFilterHeaderProps = Omit<
  React.ComponentProps<typeof ComboboxInput>,
  "children"
> &
  (
    | { variant?: "default"; children?: never }
    | { variant: "filled"; children?: React.ReactNode }
  );

function ComboboxFilterHeader({
  variant = "default",
  children,
  ...props
}: ComboboxFilterHeaderProps) {
  if (variant === "filled") {
    if (children != null) {
      return (
        <ComboboxPrimitive.Chips
          render={<MenuHeader variant="filled" />}
          className="relative z-10 max-h-60 cursor-text flex-wrap gap-1 overflow-y-auto text-sm"
        >
          {children}
          <ComboboxChipsInput {...props} />
        </ComboboxPrimitive.Chips>
      );
    }
    return (
      <MenuHeader variant="filled" className="text-sm">
        <ComboboxInput {...props} />
      </MenuHeader>
    );
  }
  return (
    <MenuHeader>
      <MenuInput>
        <ComboboxInput {...props} />
      </MenuInput>
    </MenuHeader>
  );
}

function ComboboxContent({
  className,
  variant = "floating",
  side = "bottom",
  sideOffset = 8,
  align = "start",
  alignOffset = 0,
  anchor,
  style,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    "align" | "alignOffset" | "anchor" | "side" | "sideOffset"
  > & {
    variant?: "floating" | "inline";
  }) {
  if (variant === "inline") {
    return (
      <div
        data-slot="combobox-content"
        data-variant={variant}
        role="presentation"
        className={cn(
          "group/combobox-content relative w-full overflow-hidden",
          className,
        )}
        {...props}
      />
    );
  }

  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className={cn(positioner())}
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          data-variant={variant}
          style={style}
          className={cn(
            popup({ type: "combobox" }),
            "min-w-(--anchor-width)",
            className,
          )}
          {...props}
        />
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

function ComboboxList({ ...props }: ComboboxPrimitive.List.Props) {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      render={<MenuList />}
      {...props}
    />
  );
}

interface ComboboxItemProps extends ComboboxPrimitive.Item.Props {
  className?: string;
  icon?: React.ReactNode;
  label?: React.ReactNode;
  desc?: string;
  showIndicator?: boolean;
}

function ComboboxItem({
  className,
  value,
  icon,
  label,
  desc,
  showIndicator = true,
  children,
  ...props
}: ComboboxItemProps) {
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      value={value as unknown}
      render={
        <MenuItem
          className={className}
          icon={icon}
          label={label ?? String(value)}
          desc={desc}
        />
      }
      {...props}
    >
      {children}
      {showIndicator && (
        <ComboboxPrimitive.ItemIndicator
          data-slot="combobox-item-indicator"
          render={<MenuItemCheck />}
        />
      )}
    </ComboboxPrimitive.Item>
  );
}

interface ComboboxCreatableItemProps extends ComboboxPrimitive.Item.Props {
  className?: string;
  value: string;
}

function ComboboxCreatableItem({
  className,
  children,
  value,
  ...props
}: ComboboxCreatableItemProps) {
  return (
    <ComboboxItem
      data-slot="combobox-creatable-item"
      className={className}
      value={value}
      label={children ?? `Create "${value}"`}
      {...props}
    />
  );
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
  return (
    <ComboboxPrimitive.Group
      data-slot="combobox-group"
      render={<MenuGroup />}
      className={cn("h-full overflow-auto", className)}
      {...props}
    />
  );
}

interface ComboboxLabelProps extends ComboboxPrimitive.GroupLabel.Props {
  title: string;
}

function ComboboxLabel({
  title,
  ...props
}: ComboboxPrimitive.GroupLabel.Props) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      render={<MenuLabel title={title} />}
      {...props}
    />
  );
}

function ComboboxCollection({ ...props }: ComboboxPrimitive.Collection.Props) {
  return (
    <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />
  );
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn(
        "hidden min-h-7 items-center p-2 text-sm/tight text-texSec select-none",
        "group-data-empty/combobox-content:flex",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxSeparator({ ...props }: ComboboxPrimitive.Separator.Props) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      render={<Separator />}
      {...props}
    />
  );
}

type ComboboxChipsProps = React.ComponentPropsWithRef<
  typeof ComboboxPrimitive.Chips
> &
  ComboboxPrimitive.Chips.Props & {
    variant?: "floating" | "inline";
    hideClearButton?: boolean;
  };

function ComboboxChips({
  className,
  variant = "floating",
  hideClearButton,
  ...props
}: ComboboxChipsProps) {
  const isInline = variant === "inline";

  const chips = (
    <ComboboxPrimitive.Chips
      data-slot="combobox-chips"
      data-variant={variant}
      className={cn(
        "relative min-h-[34px] cursor-text border-borPriTra bg-bacSecTra text-sm transition-[color,box-shadow] outline-none",
        "flex flex-wrap gap-1",
        isInline
          ? "rounded-none border-b p-2"
          : "rounded-md border focus-within:shadow-notion",
        !hideClearButton && "pe-9",
        className,
      )}
      {...props}
    />
  );

  return isInline ? chips : <ComboboxPrimitive.InputGroup render={chips} />;
}

function ComboboxChip({
  className,
  children,
  ...props
}: ComboboxPrimitive.Chip.Props) {
  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      render={<Badge variant="tag" size="md" />}
      className={cn(
        "my-0.5 h-5 max-w-full min-w-0 shrink-0 pr-0 text-sm/tight focus-visible:shadow-notion",
        className,
      )}
      {...props}
    >
      <span className="truncate">{children}</span>
      <ComboboxPrimitive.ChipRemove
        data-slot="combobox-chip-remove"
        render={<Button variant="ghost" />}
        className="size-5 shrink-0"
        aria-label="Remove"
      >
        <Icon.Close className="size-3.5 fill-icoPri" />
      </ComboboxPrimitive.ChipRemove>
    </ComboboxPrimitive.Chip>
  );
}

function ComboboxChipsInput({
  className,
  ...props
}: ComboboxPrimitive.Input.Props) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chips-input"
      className={cn(
        "min-w-20",
        comboboxInputClassName,
        "data-[has-chips=true]:ml-1",
        className,
      )}
      {...props}
    />
  );
}

function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null);
}

export {
  Combobox,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxChip,
  ComboboxClear,
  ComboboxCollection,
  ComboboxContent,
  ComboboxCreatableItem,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxFilterHeader,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
};
export type {
  ComboboxChipsProps,
  ComboboxLabelProps,
  ComboboxItemProps,
  ComboboxCreatableItemProps,
};
