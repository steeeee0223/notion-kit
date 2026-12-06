import type { ReactNode } from "react";

import type { Row } from "@notion-kit/table-hook";
import {
  referenceLabel,
  type PropertyReference,
} from "@notion-kit/table-hook/plugins";
import { IconBlock, type IconData } from "@notion-kit/ui/icon-block";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  ComboboxChip,
  ComboboxValue,
} from "@notion-kit/ui/primitives";

interface ReferenceLabelProps {
  name: string;
  icon?: ReactNode;
}

export function ReferenceLabel({ name, icon }: ReferenceLabelProps) {
  return (
    <span className="inline-flex h-5 max-w-full min-w-0 items-center gap-1.5 px-1.5 align-middle text-sm/5 font-medium">
      {icon}
      <span className="truncate">{name}</span>
    </span>
  );
}

export function ReferenceChips({
  getName,
  getIcon,
}: {
  getName: (value: string) => string | undefined;
  getIcon: (value: string) => ReactNode;
}) {
  return (
    <ComboboxValue>
      {(values: string[]) =>
        values.map((value) => (
          <ComboboxChip
            key={value}
            render={<div className="inline-flex items-center" />}
          >
            <ReferenceLabel
              name={getName(value) ?? value}
              icon={getIcon(value)}
            />
          </ComboboxChip>
        ))
      }
    </ComboboxValue>
  );
}

export function ReferenceAvatar({
  reference,
}: {
  reference: PropertyReference;
}) {
  return (
    <span aria-hidden="true" className="shrink-0">
      <Avatar className="size-4">
        {reference.avatarUrl && (
          <AvatarImage src={reference.avatarUrl} alt="" />
        )}
        <AvatarFallback className="text-[10px]">
          {referenceLabel(reference).slice(0, 1).toUpperCase()}
        </AvatarFallback>
      </Avatar>
    </span>
  );
}

export function ReferenceRowIcon({ icon }: { icon?: IconData }) {
  if (!icon) return null;
  return (
    <span aria-hidden="true" className="shrink-0">
      <IconBlock icon={icon} className="size-4 p-0" />
    </span>
  );
}

const iconsByRows = new WeakMap<
  readonly Row[],
  ReadonlyMap<string, IconData | undefined>
>();

export function getReferenceRowIcons(rows?: readonly Row[]) {
  if (!rows) return undefined;
  const previous = iconsByRows.get(rows);
  if (previous) return previous;

  // The cells in a column share the same source snapshot.
  const icons = new Map(rows.map(({ id, icon }) => [id, icon]));
  iconsByRows.set(rows, icons);
  return icons;
}
