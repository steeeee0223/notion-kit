import { cn } from "@notion-kit/cn";
import { Icon } from "@notion-kit/icons";
import type { RowViewType } from "@notion-kit/table-hook";
import { IconBlock, type IconData } from "@notion-kit/ui/icon-block";

interface DefaultIconProps {
  type: string;
  className?: string;
}

export function DefaultIcon({ type, className }: DefaultIconProps) {
  const iconClassName = cn("block size-4 shrink-0", className);
  switch (type) {
    case "title":
      return <Icon.TypesTitle className={iconClassName} />;
    case "text":
      return <Icon.TypesText className={iconClassName} />;
    case "checkbox":
      return <Icon.TypesCheckbox className={iconClassName} />;
    case "select":
      return <Icon.TypesSelect className={iconClassName} />;
    case "multi-select":
      return <Icon.TypesMultiSelect className={iconClassName} />;
    case "id":
      return <Icon.Numero className={iconClassName} />;
    case "number":
      return <Icon.HashTag className={iconClassName} />;
    case "person":
      return <Icon.Friends className={iconClassName} />;
    case "created-by":
    case "last-edited-by":
      return <Icon.UserCircle className={iconClassName} />;
    case "location":
      return <Icon.MapPinAlternate className={iconClassName} />;
    case "relation":
      return <Icon.ArrowUpRightSquare className={iconClassName} />;
    case "email":
      return <Icon.Username className={iconClassName} />;
    case "phone":
      return <Icon.PhoneCall className={iconClassName} />;
    case "url":
      return <Icon.Link className={iconClassName} />;
    case "date":
      return <Icon.TypesDate className={iconClassName} />;
    case "created-time":
    case "last-edited-time":
      return <Icon.TypesClock className={iconClassName} />;
    default:
      return <div className={iconClassName} />;
  }
}

interface ColorIconProps {
  color: string;
}

export function ColorIcon({ color }: ColorIconProps) {
  return (
    <div
      className="block size-[18px] shrink-0 rounded-sm"
      style={{ backgroundColor: color }}
    />
  );
}

interface LayoutIconProps {
  layout: string;
  className?: string;
}

export function LayoutIcon({ layout, className }: LayoutIconProps) {
  switch (layout) {
    case "table":
      return <Icon.ViewTable className={className} />;
    case "board":
      return <Icon.ViewBoard className={className} />;
    case "timeline":
      return <Icon.ViewTimeline className={className} />;
    case "calendar":
      return <Icon.ViewCalendar className={className} />;
    case "list":
      return <Icon.BulletedList className={className} />;
    case "gallery":
      return <Icon.SquareGrid2x2 className={className} />;
    case "chart":
      return <Icon.ViewChart className={className} />;
    case "map":
      return <Icon.Map className={className} />;
    default:
      return null;
  }
}

interface RowViewIconProps {
  rowView: RowViewType;
  className?: string;
}

export function RowViewIcon({ rowView, className }: RowViewIconProps) {
  const iconClassName = cn("size-5", className);
  switch (rowView) {
    case "center":
      return <Icon.PeekCenter className={iconClassName} />;
    case "side":
      return <Icon.PeekSide className={iconClassName} />;
    case "full":
      return <Icon.PeekFull className={iconClassName} />;
    default:
      return null as never;
  }
}

interface DataSourceIconProps {
  icon?: IconData | null;
  /** Sizes the icon to sit inside a line of text. */
  inline?: boolean;
}

export function DataSourceIcon({ icon, inline }: DataSourceIconProps) {
  const className = inline ? "size-4 shrink-0 fill-icoTer p-0" : undefined;
  return icon ? (
    <IconBlock icon={icon} className={className} />
  ) : (
    <Icon.ViewTable className={className} />
  );
}
