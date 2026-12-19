import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";

import { cn } from "@notion-kit/cn";
import { Icon } from "@notion-kit/icons";

import { buttonVariants, type ButtonVariants } from "./variants";

export interface ButtonProps
  extends Omit<useRender.ComponentProps<"button">, "color">, ButtonVariants {}

function Button({
  className,
  variant,
  color,
  size,
  render,
  ...props
}: ButtonProps) {
  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps(
      {
        "data-slot": "button",
        "data-variant": variant ?? undefined,
        "data-color": color,
        className: buttonVariants({ variant, color, size, className }),
      },
      props,
    ),
  });
}

type CloseButtonProps = Omit<ButtonProps, "variant" | "size">;

function CloseButton({ className, children, ...props }: CloseButtonProps) {
  return (
    <Button
      type="button"
      aria-label="Close"
      {...props}
      variant={null}
      size={null}
      className={cn(
        "size-[18px] shrink-0 rounded-full bg-closeButBac fill-closeButIco enabled:hover:bg-closeButHovBac disabled:bg-transparent disabled:opacity-40",
        className,
      )}
    >
      {children ?? <Icon.Close className="size-3.5" />}
    </Button>
  );
}

interface TextLinkProps extends useRender.ComponentProps<"button"> {
  variant?: "default" | "blue";
}

function TextLink({
  variant = "default",
  render,
  className,
  ...props
}: TextLinkProps) {
  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps(
      {
        "data-slot": "text-link",
        type: render ? undefined : "button",
        className: cn(
          "inline cursor-pointer text-inherit hover:text-redTexAccPri focus-visible:underline focus-visible:decoration-2 focus-visible:underline-offset-2 focus-visible:outline-hidden disabled:cursor-not-allowed disabled:text-texDis",
          variant === "blue" ? "text-bluTexAccPri" : "underline",
          className,
        ),
      },
      props,
    ),
  });
}

export { Button, CloseButton, TextLink };
export type { TextLinkProps };
