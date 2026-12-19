import { cn } from "@notion-kit/cn";
import { LAYOUT_LABELS, type DatabaseView } from "@notion-kit/table-hook";
import { IconBlock } from "@notion-kit/ui/icon-block";

import { LayoutIcon, MetaFields } from "@/common";

import type { DatabaseCtx } from "./database-context";

export function getViewName({ name, view }: DatabaseView) {
  return name.trim() ? name : LAYOUT_LABELS[view.layout];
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
      layout={view.view.layout}
      className={cn("fill-current text-icoTer", className)}
    />
  );
}

interface ViewMetaProps {
  database: DatabaseCtx;
  view: DatabaseView;
}

export function ViewMeta({ database, view }: ViewMetaProps) {
  return (
    <MetaFields
      key={view.id}
      kind="view"
      nameLabel="View name"
      value={{ ...view, name: getViewName(view) }}
      defaultIcon={
        <LayoutIcon
          layout={view.view.layout}
          className="fill-current text-icoTer"
        />
      }
      onUpdate={(meta) => database.updateView(view.id, meta)}
    />
  );
}
