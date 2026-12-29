import React, { useId } from "react";

import { cn } from "@notion-kit/cn";
import { Icon } from "@notion-kit/icons";

import { Label } from "./label";
import { Switch } from "./switch";
import {
  groupVariants,
  inputVariants,
  menuItemVariants,
  typography,
  type MenuItemVariants,
} from "./variants";

function MenuContent({ children }: React.PropsWithChildren) {
  return (
    <div
      data-slot="menu-content"
      className="relative flex min-h-0 w-full flex-auto flex-col overflow-hidden"
    >
      {children}
    </div>
  );
}

interface MenuHeaderProps extends React.ComponentProps<"div"> {
  variant?: "default" | "filled";
}

function MenuHeader({
  variant = "default",
  className,
  ...props
}: MenuHeaderProps) {
  return (
    <div
      data-slot="menu-header"
      data-variant={variant}
      className={cn(
        "flex min-w-0 shrink-0 items-center gap-1.5",
        variant === "filled"
          ? "border-b bg-bacSecTra p-2"
          : "bg-inherit px-3 pt-3 pb-2",
        className,
      )}
      {...props}
    />
  );
}

interface MenuInputProps extends React.ComponentProps<"div"> {
  variant?: "default" | "flat";
}

function MenuInput({ variant, className, ...props }: MenuInputProps) {
  return (
    <div
      data-slot="menu-input"
      className={cn(inputVariants({ variant }), "min-w-0", className)}
      {...props}
    />
  );
}

function MenuList({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="menu-list"
      className={cn(
        "max-h-(--max-list-height) min-h-0 overflow-x-hidden overflow-y-auto focus-visible:outline-none",
        className,
      )}
      {...props}
    />
  );
}

function MenuGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="menu-group"
      role="group"
      className={cn(groupVariants({ className }))}
      {...props}
    />
  );
}

interface MenuLabelProps extends Omit<React.ComponentProps<"div">, "title"> {
  title?: React.ReactNode;
}

function MenuLabel({ className, title, children, ...props }: MenuLabelProps) {
  return (
    <div
      data-slot="menu-label"
      className={cn(
        typography("label"),
        "my-1 flex fill-icoTer px-3.5 text-texSec select-none",
        className,
      )}
      {...props}
    >
      <div className="flex self-center">{title}</div>
      {children}
    </div>
  );
}

interface MenuItemProps extends React.ComponentProps<"div">, MenuItemVariants {
  icon?: React.ReactNode;
  label?: React.ReactNode;
  desc?: string;
}

function MenuItem({
  variant,
  className,
  icon,
  label,
  desc,
  children,
  ...props
}: MenuItemProps) {
  const iconChildren = React.Children.toArray(icon);
  return (
    <div
      data-slot="menu-item"
      role="menuitem"
      className={cn(menuItemVariants({ variant }), "group/item", className)}
      aria-label={typeof label === "string" ? label : undefined}
      aria-describedby={desc ? "menu-item-desc" : undefined}
      {...props}
    >
      <div
        data-slot="menu-item-icon"
        className={cn(
          "peer mr-1 flex items-center justify-center empty:hidden [&_svg]:fill-inherit",
          iconChildren.length === 1 && "size-5",
        )}
      >
        {icon}
      </div>
      <div
        data-slot="menu-item-body"
        className="mx-1.5 min-w-0 flex-auto truncate peer-empty:mx-0"
      >
        {desc ? (
          <div className="my-1 space-y-0.5">
            <div className="truncate">{label}</div>
            <div
              id="menu-item-desc"
              className="overflow-hidden text-xs text-ellipsis whitespace-normal text-texSec"
            >
              {desc}
            </div>
          </div>
        ) : (
          label
        )}
      </div>
      {children}
    </div>
  );
}

interface MenuItemActionProps extends React.PropsWithChildren {
  className?: string;
}

function MenuItemAction({ className, children }: MenuItemActionProps) {
  return (
    <div
      data-slot="menu-item-action"
      className={cn(
        "ml-auto min-w-0 shrink-0 [&_svg]:block [&_svg]:shrink-0",
        className,
      )}
    >
      {children}
    </div>
  );
}

function MenuItemCheck() {
  return (
    <MenuItemAction
      data-slot="menu-item-check"
      className="pointer-events-none w-3.5"
    >
      <Icon.Check className="size-full fill-icoPri" />
    </MenuItemAction>
  );
}

function MenuItemSelect({ className, children }: MenuItemActionProps) {
  return (
    <MenuItemAction className={cn("flex items-center text-texTer", className)}>
      {children}
      <Icon.Chevron
        side="right"
        className="ml-1.5 h-full w-3 fill-icoTer transition-[rotate] group-data-[state='open']/item:rotate-90"
      />
    </MenuItemAction>
  );
}

function MenuItemShortcut({
  children,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <MenuItemAction data-slot="menu-item-shortcut" {...props}>
      <span className="font-sans text-xs whitespace-nowrap text-texTer">
        {children}
      </span>
    </MenuItemAction>
  );
}

interface MenuItemSwitchProps extends MenuItemProps {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

/**
 * @deprecated
 */
function MenuItemSwitch({
  checked = false,
  onCheckedChange,
  ...props
}: MenuItemSwitchProps) {
  const id = useId();
  return (
    <Label htmlFor={id}>
      <MenuItem {...props}>
        <MenuItemAction>
          <Switch
            id={id}
            size="sm"
            checked={checked}
            onCheckedChange={onCheckedChange}
          />
        </MenuItemAction>
      </MenuItem>
    </Label>
  );
}

function MenuFooter({ className, ...props }: React.ComponentProps<"footer">) {
  return (
    <footer
      data-slot="menu-footer"
      className={cn(
        "flex min-h-7 w-full flex-col items-center px-3 py-1 text-xs text-texTer",
        className,
      )}
      {...props}
    />
  );
}

export {
  MenuContent,
  MenuHeader,
  MenuInput,
  MenuList,
  MenuGroup,
  MenuLabel,
  MenuItem,
  MenuItemAction,
  MenuItemCheck,
  MenuItemSelect,
  MenuItemShortcut,
  MenuItemSwitch,
  MenuFooter,
};
