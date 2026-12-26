import type { ComponentProps } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";

import { cn } from "@notion-kit/cn";
import { Icon } from "@notion-kit/icons";

import { buttonVariants } from "./variants";

function Breadcrumb(props: ComponentProps<"nav">) {
  return <nav data-slot="breadcrumb" aria-label="Breadcrumb" {...props} />;
}

function BreadcrumbList({ className, ...props }: ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn("flex min-w-0 items-center text-sm text-texSec", className)}
      {...props}
    />
  );
}

function BreadcrumbItem({ className, ...props }: ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn("flex min-w-0 items-center", className)}
      {...props}
    />
  );
}

function BreadcrumbLink({
  render,
  className,
  ...props
}: useRender.ComponentProps<"a">) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps(
      {
        "data-slot": "breadcrumb-link",
        className: cn(
          buttonVariants({ variant: "ghost:secondary", size: "xs" }),
          "min-w-0",
          className,
        ),
      },
      props,
    ),
  });
}

function BreadcrumbPage({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      className={cn("min-w-0 truncate px-1.5 text-texPri", className)}
      {...props}
    />
  );
}

function BreadcrumbSeparator({ children, ...props }: ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden
      className="shrink-0 px-1 text-texTer"
      {...props}
    >
      {children ?? "/"}
    </li>
  );
}

function BreadcrumbEllipsis(props: ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      className="inline-flex size-4"
      {...props}
    >
      <Icon.Dots aria-hidden />
    </span>
  );
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
};
