import * as React from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";

import { cn } from "@notion-kit/cn";
import { Icon } from "@notion-kit/icons";

import { Button, CloseButton, type ButtonProps } from "./button";
import { inputFieldClassName, popup, positioner } from "./design";
import { MenuGroup, MenuItem, MenuItemCheck, MenuLabel } from "./menu";
import { Separator } from "./separator";
import { inputVariants, type MenuItemVariants } from "./variants";

const Select = SelectPrimitive.Root;
const SelectFilter = SelectPrimitive.FilterProvider;

function SelectInput({ className, ...props }: SelectPrimitive.Input.Props) {
  return (
    <div className="mx-3 mt-3 mb-2 shrink-0">
      <div className={cn(inputVariants({ className }))}>
        <SelectPrimitive.Input
          data-slot="select-input"
          className={inputFieldClassName}
          {...props}
        />
        <SelectClear />
      </div>
    </div>
  );
}

function SelectClear(props: SelectPrimitive.Clear.Props) {
  return (
    <SelectPrimitive.Clear
      data-slot="select-clear"
      aria-label="Clear search"
      render={<CloseButton />}
      {...props}
    />
  );
}

function SelectEmpty({ className, ...props }: SelectPrimitive.Empty.Props) {
  return (
    <SelectPrimitive.Empty
      data-slot="select-empty"
      className={cn("px-3 py-2 text-sm text-texSec empty:hidden", className)}
      {...props}
    />
  );
}

function SelectList({ className, ...props }: SelectPrimitive.List.Props) {
  return (
    <SelectPrimitive.List
      data-slot="select-list"
      className={cn("max-h-75 overflow-x-hidden overflow-y-auto", className)}
      {...props}
    />
  );
}

function SelectGroup({ ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      render={<MenuGroup />}
      {...props}
    />
  );
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("min-w-0 flex-1 text-left", className)}
      {...props}
    />
  );
}

function SelectIcon({ ...props }: SelectPrimitive.Icon.Props) {
  return <SelectPrimitive.Icon data-slot="select-icon" {...props} />;
}

interface SelectTriggerProps extends SelectPrimitive.Trigger.Props {
  variant?: Exclude<
    ButtonProps["variant"],
    `solid:${string}` | `soft:${string}` | null
  >;
  size?: Extract<ButtonProps["size"], "xs" | "sm">;
}

function SelectTrigger({
  variant,
  size,
  className,
  children,
  ...props
}: SelectTriggerProps) {
  if (props.render) {
    return (
      <SelectPrimitive.Trigger
        data-slot="select-trigger"
        className={className}
        {...props}
      >
        {children}
      </SelectPrimitive.Trigger>
    );
  }

  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      render={<Button variant={variant} size={size} />}
      className={cn(
        "relative flex w-full min-w-0 shrink-0 justify-normal placeholder:text-texSec",
        "[&>span]:line-clamp-1",
        className,
      )}
      {...props}
    >
      {children}
      <SelectIcon className="ml-auto shrink-0">
        <Icon.Chevron side="down" className="fill-icoTer" />
      </SelectIcon>
    </SelectPrimitive.Trigger>
  );
}

function SelectScrollUpButton({
  className,
  ...props
}: SelectPrimitive.ScrollUpArrow.Props) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(
        "flex cursor-default items-center justify-center py-1",
        className,
      )}
      {...props}
    >
      <Icon.Chevron side="up" className="size-4" />
    </SelectPrimitive.ScrollUpArrow>
  );
}

function SelectScrollDownButton({
  className,
  ...props
}: SelectPrimitive.ScrollDownArrow.Props) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(
        "flex cursor-default items-center justify-center py-1",
        className,
      )}
      {...props}
    >
      <Icon.Chevron side="down" className="size-4" />
    </SelectPrimitive.ScrollDownArrow>
  );
}

type SelectPositionerProps = Pick<
  SelectPrimitive.Positioner.Props,
  "align" | "alignOffset" | "side" | "sideOffset" | "collisionPadding"
>;

type SelectContentProps = SelectPrimitive.Popup.Props & SelectPositionerProps;

function SelectContent({
  className,
  children,
  align,
  alignOffset,
  collisionPadding,
  side = "bottom",
  sideOffset = 4,
  ...props
}: SelectContentProps) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        side={side}
        sideOffset={sideOffset}
        className={cn(positioner())}
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={cn(
            popup({ type: "select" }),
            "[&:has([data-slot=select-input])>[data-slot^=select-scroll]]:hidden",
            className,
          )}
          {...props}
        >
          <SelectScrollUpButton />
          {children}
          <SelectScrollDownButton />
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

interface SelectLabelProps extends SelectPrimitive.GroupLabel.Props {
  title: string;
}

function SelectLabel({ title, ...props }: SelectLabelProps) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      render={<MenuLabel title={title} />}
      {...props}
    />
  );
}

interface SelectItemProps
  extends
    Omit<SelectPrimitive.Item.Props, "className" | "render">,
    MenuItemVariants {
  className?: string;
  icon?: React.ReactNode;
  desc?: string;
  hideCheck?: boolean;
}
function SelectItem({
  className,
  hideCheck = false,
  children,
  icon,
  label,
  desc,
  ...props
}: SelectItemProps) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      label={label}
      render={
        <MenuItem
          className={className}
          icon={icon}
          label={children ?? label}
          desc={desc}
        >
          {!hideCheck && (
            <SelectPrimitive.ItemIndicator
              data-slot="select-item-indicator"
              render={<MenuItemCheck />}
            />
          )}
        </MenuItem>
      }
      {...props}
    />
  );
}

function SelectSeparator({ ...props }: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      render={<Separator />}
      {...props}
    />
  );
}

export {
  Select,
  SelectFilter,
  SelectInput,
  SelectClear,
  SelectList,
  SelectEmpty,
  SelectGroup,
  SelectValue,
  SelectIcon,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
};
