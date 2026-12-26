import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { Menu } from "@base-ui/react/menu";

import type { Page, UpdatePageParams } from "@notion-kit/schemas";

import { IconBlock } from "@/icon-block";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
  menuItemVariants,
} from "@/primitives";

import { RenamePopover } from "./_components";

type PageLabel = Pick<Page, "id" | "title" | "icon">;
type Ancestor = PageLabel & { href?: string };

export interface PageBreadcrumbProps {
  page: PageLabel;
  /** Ordered from the workspace root to the immediate parent. */
  ancestors: readonly Ancestor[];
  onNavigate?: (pageId: string) => void;
  onUpdate?: (update: Pick<UpdatePageParams, "title" | "icon">) => void;
  readOnly?: boolean;
  className?: string;
  "aria-label"?: string;
}

function PageName({ page }: { page: PageLabel }) {
  return (
    <>
      {page.icon && <IconBlock icon={page.icon} aria-hidden />}
      <span className="truncate">{page.title || "Untitled"}</span>
    </>
  );
}

function OverflowMenu({
  pages,
  onNavigate,
}: {
  pages: readonly Ancestor[];
  onNavigate: PageBreadcrumbProps["onNavigate"];
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Show parent pages"
          />
        }
      >
        <BreadcrumbEllipsis />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="w-64 max-w-(--available-width)"
      >
        <DropdownMenuGroup>
          {pages.map((item) =>
            item.href ? (
              <Menu.Item
                key={item.id}
                nativeButton={false}
                render={
                  <a
                    href={item.href}
                    aria-label={item.title || "Untitled"}
                    className={menuItemVariants()}
                  />
                }
              >
                <PageName page={item} />
              </Menu.Item>
            ) : (
              <DropdownMenuItem
                key={item.id}
                label={item.title || "Untitled"}
                icon={item.icon && <IconBlock icon={item.icon} />}
                disabled={!onNavigate}
                onClick={() => onNavigate?.(item.id)}
              />
            ),
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function PageBreadcrumb({
  page,
  ancestors,
  onNavigate,
  onUpdate,
  readOnly,
  className,
  "aria-label": label,
}: PageBreadcrumbProps) {
  const list = useRef<HTMLOListElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = list.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Reserve room for the current title and one overflow button before
  // allocating space to the root and the nearest parents.
  const capacity = Math.max(0, Math.floor((width - 112) / 104));
  const overflow = ancestors.length > capacity;
  const rootCount = overflow && capacity >= 2 ? 1 : 0;
  const parentCount = Math.max(0, capacity - rootCount - 1);
  const hidden = ancestors.slice(rootCount, ancestors.length - parentCount);
  const items = overflow
    ? [
        ...ancestors.slice(0, rootCount),
        hidden,
        ...ancestors.slice(ancestors.length - parentCount),
      ]
    : ancestors;
  const name = <PageName page={page} />;

  return (
    <Breadcrumb className={className} aria-label={label ?? "Page path"}>
      <BreadcrumbList ref={list} className="w-full">
        {items.map((item) => (
          <Fragment key={Array.isArray(item) ? "overflow" : item.id}>
            {Array.isArray(item) ? (
              <BreadcrumbItem className="shrink-0">
                <OverflowMenu pages={item} onNavigate={onNavigate} />
              </BreadcrumbItem>
            ) : (
              <BreadcrumbItem className="max-w-40">
                <BreadcrumbLink
                  href={item.href}
                  title={item.title}
                  render={
                    item.href ? undefined : (
                      <button
                        type="button"
                        disabled={!onNavigate}
                        onClick={() => onNavigate?.(item.id)}
                      />
                    )
                  }
                >
                  <PageName page={item} />
                </BreadcrumbLink>
              </BreadcrumbItem>
            )}
            <BreadcrumbSeparator />
          </Fragment>
        ))}
        <BreadcrumbItem className="min-w-0 flex-1">
          {onUpdate && !readOnly ? (
            <RenamePopover
              title={page.title}
              icon={page.icon ?? { type: "lucide", src: "file" }}
              onChange={onUpdate}
            >
              <Button
                aria-current="page"
                title={page.title}
                variant="ghost:primary"
                size="xs"
                className="min-w-0"
              >
                {name}
              </Button>
            </RenamePopover>
          ) : (
            <BreadcrumbPage
              title={page.title}
              className="flex items-center gap-1.5"
            >
              {name}
            </BreadcrumbPage>
          )}
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
