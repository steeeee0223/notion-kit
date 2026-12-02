import { cn } from "@notion-kit/cn";
import { LAYOUT_OPTIONS, type DatabaseView } from "@notion-kit/table-hook";
import { IconBlock } from "@notion-kit/ui/icon-block";

import { LayoutIcon, MetaFields } from "@/common";

import type { DatabaseCtx } from "./database-context";

export function getViewLayout(view: DatabaseView) {
  return view.view?.layout ?? "table";
}

export function getViewName(view: DatabaseView) {
  return (
    (view.name?.trim() ? view.name : undefined) ??
    LAYOUT_OPTIONS.find(({ value }) => value === getViewLayout(view))?.label ??
    ""
  );
}

interface ViewIconProps {
  view: DatabaseView;
  className?: string;
}

export function ViewIcon({ view, className }: ViewIconProps) {
  return view.icon ? (
    <IconBlock icon={view.icon} className={className} />
  ) : (
    <LayoutIcon
      layout={getViewLayout(view)}
      className={cn("fill-current text-icon", className)}
    />
  );
}

interface ViewMetaProps {
  database: DatabaseCtx;
  view: DatabaseView;
}

/**
 * @summary The icon, name, and description fields of a view
 */
export function ViewMeta({ database, view }: ViewMetaProps) {
  return (
    <MetaFields
      key={view.id}
      kind="view"
      nameLabel="View name"
      value={{ ...view, name: getViewName(view) }}
      defaultIcon={<ViewIcon view={{ ...view, icon: null }} />}
      onUpdate={(meta) => database.updateView(view.id, meta)}
    />
  );
}
