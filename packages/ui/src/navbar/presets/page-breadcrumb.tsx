import { Fragment, useState } from "react";
import { Menu } from "@base-ui/react/menu";

import type { Page, UpdatePageParams } from "@notion-kit/schemas";

import { IconBlock } from "@/icon-block";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  menuItemVariants,
  TooltipPreset,
} from "@/primitives";

import { RenamePopover } from "./_components";

type PageLabel = Pick<Page, "id" | "title" | "icon">;
type PageEntry = PageLabel & {
  href?: string;
  children?: readonly PageEntry[];
};

type Ancestor = PageEntry & {
  /** Other pages at this level, in display order. */
  siblings?: readonly PageEntry[];
  groupTitle?: string;
};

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

type Navigate = PageBreadcrumbProps["onNavigate"];

function PageMenuItem({
  page,
  onNavigate,
}: {
  page: PageEntry;
  onNavigate: Navigate;
}) {
  const title = page.title || "Untitled";
  const icon = page.icon && <IconBlock icon={page.icon} aria-hidden />;
  if (page.children?.length) {
    return (
      <DropdownMenuSub>
        <DropdownMenuSubTrigger label={title} icon={icon} />
        <DropdownMenuContent
          side="right"
          align="start"
          sideOffset={0}
          className="w-60 max-w-(--available-width)"
        >
          <DropdownMenuGroup>
            <PageMenuLeaf page={page} onNavigate={onNavigate} />
            {page.children.map((child) => (
              <PageMenuItem
                key={child.id}
                page={child}
                onNavigate={onNavigate}
              />
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenuSub>
    );
  }
  return <PageMenuLeaf page={page} onNavigate={onNavigate} />;
}

function PageMenuLeaf({
  page,
  onNavigate,
}: {
  page: PageEntry;
  onNavigate: Navigate;
}) {
  const title = page.title || "Untitled";
  const icon = page.icon && <IconBlock icon={page.icon} aria-hidden />;
  if (page.href) {
    return (
      <Menu.LinkItem
        href={page.href}
        label={title}
        closeOnClick
        className={menuItemVariants({
          className: "gap-1.5 focus-visible:bg-bacTerTra",
        })}
      >
        <PageName page={page} />
      </Menu.LinkItem>
    );
  }
  return (
    <DropdownMenuItem
      label={title}
      icon={icon}
      disabled={!onNavigate}
      onClick={() => onNavigate?.(page.id)}
    />
  );
}

function PageMenu({
  pages,
  title,
  onNavigate,
  overflow,
}: {
  pages: readonly Ancestor[];
  title: string;
  onNavigate: Navigate;
  overflow?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const first = pages[0];
  if (!first) return null;
  const trigger = overflow ? (
    <TooltipPreset description={`${pages.length} more`}>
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
    </TooltipPreset>
  ) : (
    <DropdownMenuTrigger
      openOnHover
      render={
        <Button
          variant="ghost:secondary"
          size="xs"
          className="min-w-0"
          title={first.title}
        />
      }
    >
      <PageName page={first} />
    </DropdownMenuTrigger>
  );

  return (
    <DropdownMenu
      modal={false}
      onOpenChange={(open) => {
        if (!open) setExpanded(false);
      }}
    >
      {trigger}
      <DropdownMenuContent
        align="start"
        className="w-60 max-w-(--available-width)"
      >
        <PageMenuEntries
          pages={pages}
          title={title}
          onNavigate={onNavigate}
          overflow={overflow}
          expanded={expanded}
          onExpand={() => setExpanded(true)}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function PageMenuEntries({
  pages,
  title,
  onNavigate,
  overflow,
  expanded,
  onExpand,
}: {
  pages: readonly Ancestor[];
  title: string;
  onNavigate: Navigate;
  overflow?: boolean;
  expanded: boolean;
  onExpand: () => void;
}) {
  const pageIds = new Set(pages.map((page) => page.id));
  const others =
    pages[0]?.siblings?.filter((item) => !pageIds.has(item.id)) ?? [];
  const entries = [...pages, ...others];
  const limit = Math.max(pages.length, overflow ? 4 : 5);
  const remaining = entries.length - limit;
  return (
    <DropdownMenuGroup>
      <DropdownMenuLabel title={title} />
      {(expanded ? entries : entries.slice(0, limit)).map((item) => (
        <PageMenuItem key={item.id} page={item} onNavigate={onNavigate} />
      ))}
      {!expanded && remaining > 0 && (
        <DropdownMenuItem
          variant="secondary"
          closeOnClick={false}
          label={overflow ? "More pages" : `${remaining} more`}
          onClick={onExpand}
        />
      )}
    </DropdownMenuGroup>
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
  const hidden = ancestors.slice(1, -1);
  const root = ancestors[0];
  const parent = ancestors.at(-1);
  const visible = hidden.length && root && parent ? [root, parent] : ancestors;
  const name = <PageName page={page} />;

  return (
    <Breadcrumb className={className} aria-label={label ?? "Page path"}>
      <BreadcrumbList className="w-full">
        {visible.map((item, index) => (
          <Fragment key={item.id}>
            {index === 1 && hidden.length > 0 && (
              <>
                <BreadcrumbItem className="shrink-0">
                  <PageMenu
                    overflow
                    pages={hidden}
                    title={`Other pages in ${root?.title ?? "Untitled"}`}
                    onNavigate={onNavigate}
                  />
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </>
            )}
            <BreadcrumbItem className="max-w-40">
              <PageMenu
                pages={[item]}
                title={
                  item.groupTitle ??
                  (index === 0
                    ? "Private"
                    : `Other pages in ${ancestors.at(-2)?.title ?? "Untitled"}`)
                }
                onNavigate={onNavigate}
              />
            </BreadcrumbItem>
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
