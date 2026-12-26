import { Toolbar as Primitive } from "@base-ui/react/toolbar";

import { cn } from "@notion-kit/cn";

import { Button } from "./button";
import { inputFieldClassName } from "./input-styles";
import { Separator } from "./separator";
import { buttonVariants, inputVariants, type ButtonVariants } from "./variants";

function Toolbar({ className, ...props }: Primitive.Root.Props) {
  return (
    <Primitive.Root
      data-slot="toolbar"
      className={cn(
        "flex items-center gap-1 data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    />
  );
}

function ToolbarGroup({ className, ...props }: Primitive.Group.Props) {
  return (
    <Primitive.Group
      data-slot="toolbar-group"
      className={cn(
        "flex items-center gap-0.5 data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    />
  );
}

function ToolbarButton({
  variant = "ghost:primary",
  size,
  ...props
}: Primitive.Button.Props & ButtonVariants) {
  return (
    <Primitive.Button
      data-slot="toolbar-button"
      render={<Button variant={variant} size={size} />}
      {...props}
    />
  );
}

function ToolbarLink({ className, ...props }: Primitive.Link.Props) {
  return (
    <Primitive.Link
      data-slot="toolbar-link"
      className={cn(buttonVariants({ variant: "ghost:primary" }), className)}
      {...props}
    />
  );
}

function ToolbarInput({ className, ...props }: Primitive.Input.Props) {
  return (
    <Primitive.Input
      data-slot="toolbar-input"
      className={cn(inputVariants(), inputFieldClassName, "w-auto", className)}
      {...props}
    />
  );
}

function ToolbarSeparator(props: Primitive.Separator.Props) {
  return (
    <Primitive.Separator
      data-slot="toolbar-separator"
      render={<Separator />}
      {...props}
    />
  );
}

export {
  Toolbar,
  ToolbarGroup,
  ToolbarButton,
  ToolbarSeparator,
  ToolbarLink,
  ToolbarInput,
};
