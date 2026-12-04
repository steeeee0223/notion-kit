import { useState } from "react";
import { v4 } from "uuid";

import { Icon } from "@notion-kit/icons";
import {
  applyRelationChanges,
  getRelatedDatabase,
  TableViewMenuPage,
  type RelatedDatabase,
  type RelationChange,
} from "@notion-kit/table-hook";
import {
  readReferences,
  type RelationConfig,
  type RelationPlugin,
} from "@notion-kit/table-hook/plugins";
import { IconBlock } from "@notion-kit/ui/icon-block";
import {
  Button,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuEmpty,
  DropdownMenuGroup,
  DropdownMenuInput,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuList,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  Field,
  FieldLabel,
  Input,
  MenuItemSelect,
  TooltipPreset,
} from "@notion-kit/ui/primitives";

import { MenuHeader } from "@/common";
import { useDatabaseCtx } from "@/database/database-context";
import type { useTableViewCtx } from "@/table-contexts";

import { PropertySettingMenu } from "../property-setting-menu";
import { useRelatedDatabases } from "./use-related-databases";

type Table = ReturnType<typeof useTableViewCtx>["table"];
type TableMenuState = ReturnType<Table["getTableMenuState"]>;

/** Menu data that holds the chosen target until the relation is added. */
const DRAFT_KEY = "relationDatabaseId";

const TWO_WAY_HINT =
  "Show the relationship in both data sources with a related property on either side";

const limitOptions = [
  { value: "unlimited", label: "No limit" },
  { value: "one", label: "1 row" },
] as const;

function getDraftDatabaseId(menu: TableMenuState) {
  const draft = menu.data?.[DRAFT_KEY];
  return typeof draft === "string" ? draft : undefined;
}

/** Whether the edit-property page shows the searchable related-to step. */
/**
 * @summary Opens the property menu where the relation chooses its data source
 */
export function openRelationSetup(table: Table, propId: string) {
  table.setTableMenuState({
    open: true,
    page: TableViewMenuPage.EditProp,
    id: propId,
  });
}

export function isRelationTargetStep(table: Table, menu: TableMenuState) {
  if (menu.page !== TableViewMenuPage.EditProp || !menu.id) return false;
  const info = table.atoms.columnsInfo.get()[menu.id];
  return (
    info?.type === "relation" &&
    !(info.config as RelationConfig | undefined)?.databaseId &&
    getDraftDatabaseId(menu) === undefined
  );
}

export function DatabaseIcon({
  database,
  className,
}: {
  database: RelatedDatabase;
  className?: string;
}) {
  return database.icon ? (
    <IconBlock icon={database.icon} className={className} />
  ) : (
    <Icon.ViewTable className={className} />
  );
}

function canLinkBothWays(
  ctx: ReturnType<typeof useRelatedDatabases>,
  target: RelatedDatabase,
) {
  const sources = ctx.propertySources;
  return (
    target.id === ctx.local.id ||
    Boolean(sources?.onRelationChanges && sources.createReciprocalRelation)
  );
}

/** Adds the reverse property and returns its ID. */
function createReciprocalRelation(
  ctx: ReturnType<typeof useRelatedDatabases>,
  propId: string,
  target: RelatedDatabase,
  name: string,
) {
  const { table, local, propertySources } = ctx;
  if (target.id !== local.id) {
    return propertySources?.createReciprocalRelation?.({
      sourceDatabaseId: local.id,
      sourcePropertyId: propId,
      targetDatabaseId: target.id,
      name,
    });
  }
  const id = v4();
  table.addColumnInfo({
    id,
    name: table.generateUniqueColumnName(name),
    type: "relation",
    config: {
      databaseId: local.id,
      limit: "unlimited",
      reciprocalPropertyId: propId,
    } satisfies RelationConfig,
  });
  return id;
}

/**
 * @summary The first step of a new relation: choose the related data source
 */
export function RelatedToMenu({ propId }: { propId: string }) {
  const { table, databases } = useRelatedDatabases();
  const database = useDatabaseCtx();
  const siblingIds = new Set(
    database?.database.dataSources.map(({ id }) => id),
  );
  const isSuggested = ({ id }: RelatedDatabase, index: number) =>
    database ? siblingIds.has(id) : index === 0;
  const suggested = databases.filter(isSuggested);
  const existing = databases.filter((item, index) => !isSuggested(item, index));
  const select = (databaseId: string) =>
    table.setTableMenuState({
      open: true,
      page: TableViewMenuPage.EditProp,
      id: propId,
      data: { [DRAFT_KEY]: databaseId },
    });
  const renderItem = (item: RelatedDatabase) => (
    <DropdownMenuItem
      key={item.id}
      closeOnClick={false}
      icon={<DatabaseIcon database={item} />}
      label={item.name}
      onClick={() => select(item.id)}
    />
  );

  return (
    <>
      <MenuHeader title="Related to" />
      <DropdownMenuInput
        aria-label="Search data sources"
        placeholder="Link to a data source..."
      />
      <DropdownMenuList>
        {suggested.length > 0 && (
          <DropdownMenuGroup>
            <DropdownMenuLabel title="Suggested" />
            {suggested.map(renderItem)}
          </DropdownMenuGroup>
        )}
        {existing.length > 0 && (
          <DropdownMenuGroup>
            <DropdownMenuLabel title="Existing data sources" />
            {existing.map(renderItem)}
          </DropdownMenuGroup>
        )}
        <DropdownMenuEmpty>No results</DropdownMenuEmpty>
      </DropdownMenuList>
    </>
  );
}

function RelatedToItem({
  target,
  disabled,
  onClick,
}: {
  target?: RelatedDatabase;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <DropdownMenuItem
      closeOnClick={false}
      disabled={disabled}
      icon={<Icon.ArrowUpRightSquare />}
      label="Related to"
      onClick={onClick}
    >
      {target && (
        <MenuItemSelect>
          <div className="flex items-center gap-1 truncate">
            <DatabaseIcon database={target} className="size-4 shrink-0 p-0" />
            <span className="truncate">{target.name}</span>
          </div>
        </MenuItemSelect>
      )}
    </DropdownMenuItem>
  );
}

function TwoWayLabel() {
  return (
    <div className="flex items-center gap-1">
      Two-way relation
      <TooltipPreset description={TWO_WAY_HINT}>
        <Icon.QuestionMarkCircled className="size-3.5 fill-icon" />
      </TooltipPreset>
    </div>
  );
}

/**
 * @summary The second step of a new relation: name it, set its limit, and add it
 */
export function NewRelationMenu({ propId }: { propId: string }) {
  const ctx = useRelatedDatabases();
  const { table, local, propertySources } = ctx;
  const menu = table.getTableMenuState();
  const databaseId = getDraftDatabaseId(menu) ?? "";
  const target = getRelatedDatabase(databaseId, local, propertySources);
  const [name, setName] = useState(target?.name ?? "");
  const [limit, setLimit] = useState<RelationConfig["limit"]>("unlimited");
  const [twoWay, setTwoWay] = useState(false);
  const canTwoWay = target ? canLinkBothWays(ctx, target) : false;
  const backToTarget = () =>
    table.setTableMenuState({
      open: true,
      page: TableViewMenuPage.EditProp,
      id: propId,
    });

  const addRelation = () => {
    if (!target) return;
    const nextName = name.trim();
    if (nextName && nextName !== table.getColumnInfo(propId).name) {
      table.setColumnInfo(propId, {
        name: table.generateUniqueColumnName(nextName),
      });
    }
    const reciprocalPropertyId =
      twoWay && canTwoWay
        ? createReciprocalRelation(ctx, propId, target, local.name)
        : undefined;
    table.getColumn(propId)?.updateConfig<RelationPlugin>(() => ({
      databaseId: target.id,
      limit,
      ...(reciprocalPropertyId && { reciprocalPropertyId }),
    }));
    backToTarget();
  };

  if (!target) return <RelatedToMenu propId={propId} />;

  return (
    <>
      <MenuHeader title="New relation" />
      <div className="px-3 pt-1 pb-2">
        <Input
          aria-label="Relation name"
          value={name}
          onChange={(event) => setName(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") addRelation();
            else if (event.key !== "Escape") event.stopPropagation();
          }}
        />
      </div>
      <DropdownMenuGroup>
        <RelatedToItem target={target} onClick={backToTarget} />
        <PropertySettingMenu
          label="Limit"
          icon={<Icon.Numbers123 />}
          value={limit}
          options={limitOptions}
          onChange={setLimit}
        />
        <DropdownMenuCheckboxItem
          checkType="switch"
          closeOnClick={false}
          icon={<Icon.ArrowLeftRight />}
          label={<TwoWayLabel />}
          disabled={!canTwoWay}
          checked={twoWay}
          onCheckedChange={setTwoWay}
        />
      </DropdownMenuGroup>
      <div className="flex flex-col px-3 pt-1 pb-3">
        <Button variant="blue" size="sm" onClick={addRelation}>
          Add relation
        </Button>
      </div>
    </>
  );
}

function TwoWaySubmenu({
  propId,
  config,
  onChange,
  target,
}: RelationConfigProps & { target: RelatedDatabase }) {
  const ctx = useRelatedDatabases();
  const { table, local, propertySources } = ctx;
  const isLocal = target.id === local.id;
  const reciprocalId = config.reciprocalPropertyId;
  const reciprocalName = target.properties.find(
    ({ id }) => id === reciprocalId,
  )?.name;
  const [reverseName, setReverseName] = useState(reciprocalName ?? local.name);
  const canRename =
    isLocal || Boolean(propertySources?.renameReciprocalRelation);
  const canToggle = reciprocalId
    ? isLocal || Boolean(propertySources?.removeReciprocalRelation)
    : canLinkBothWays(ctx, target);

  const rename = () => {
    const name = reverseName.trim();
    if (!name || !reciprocalId || name === reciprocalName) return;
    if (isLocal) table.setColumnInfo(reciprocalId, { name });
    else
      propertySources?.renameReciprocalRelation?.(
        target.id,
        reciprocalId,
        name,
      );
  };
  const toggle = () => {
    if (reciprocalId) {
      if (isLocal) table.archiveColumn(reciprocalId);
      else propertySources?.removeReciprocalRelation?.(target.id, reciprocalId);
      onChange({ ...config, reciprocalPropertyId: undefined });
      return;
    }
    const reciprocalPropertyId = createReciprocalRelation(
      ctx,
      propId,
      target,
      reverseName.trim() || local.name,
    );
    if (!reciprocalPropertyId) return;
    onChange({ ...config, reciprocalPropertyId });
    // Link the reverse property to rows this relation already links.
    const changes = local.rows.flatMap((row): RelationChange[] => {
      const selected = readReferences(row.properties[propId]?.value);
      if (!selected.length) return [];
      return [
        {
          sourceDatabaseId: local.id,
          sourcePropertyId: propId,
          sourceRowId: row.id,
          targetDatabaseId: target.id,
          targetPropertyId: reciprocalPropertyId,
          previousRowIds: [],
          nextRowIds: selected.map(({ id }) => id),
        },
      ];
    });
    if (changes.length === 0) return;
    if (!isLocal) {
      propertySources?.onRelationChanges?.(changes);
      return;
    }
    table.setTableData((rows) => applyRelationChanges(rows, changes), {
      id: v4(),
      type: "data.cell.update",
      payload: {
        propertyId: reciprocalPropertyId,
        rowIds: [...new Set(changes.flatMap(({ nextRowIds }) => nextRowIds))],
      },
    });
  };

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger
        icon={<Icon.ArrowLeftRight />}
        label={<TwoWayLabel />}
      >
        <span className="truncate text-muted">
          {reciprocalId ? "On" : "Off"}
        </span>
      </DropdownMenuSubTrigger>
      <DropdownMenuContent sideOffset={-4} className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuCheckboxItem
            checkType="switch"
            closeOnClick={false}
            label="Two-way relation"
            disabled={!canToggle}
            checked={Boolean(reciprocalId)}
            onCheckedChange={toggle}
          />
        </DropdownMenuGroup>
        {reciprocalId && (
          <Field className="px-3 pb-2">
            <FieldLabel htmlFor={`reciprocal-name-${propId}`}>
              Related property on {target.name}
            </FieldLabel>
            <Input
              id={`reciprocal-name-${propId}`}
              value={reverseName}
              disabled={!canRename}
              onBlur={rename}
              onChange={(event) => setReverseName(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key !== "Escape") event.stopPropagation();
              }}
            />
          </Field>
        )}
      </DropdownMenuContent>
    </DropdownMenuSub>
  );
}

interface RelationConfigProps {
  propId: string;
  config: RelationConfig;
  onChange: (config: RelationConfig) => void;
}

/**
 * @summary Settings of a relation that already has a related data source
 */
export function RelationConfigItems(props: RelationConfigProps) {
  const { propId, config, onChange } = props;
  const { propertySources, local } = useRelatedDatabases();
  const target = getRelatedDatabase(config.databaseId, local, propertySources);
  const linkedRows = local.rows.map(
    ({ properties }) => readReferences(properties[propId]?.value).length,
  );

  return (
    <>
      <TooltipPreset
        side="left"
        sideOffset={6}
        description="The related data source cannot be changed after creation"
      >
        <RelatedToItem target={target} disabled />
      </TooltipPreset>
      <PropertySettingMenu<RelationConfig["limit"]>
        label="Limit"
        icon={<Icon.Numbers123 />}
        value={config.limit}
        options={limitOptions.map((option) => ({
          ...option,
          disabled:
            option.value === "one" && linkedRows.some((count) => count > 1),
        }))}
        onChange={(limit) => onChange({ ...config, limit })}
      />
      {target && <TwoWaySubmenu {...props} target={target} />}
    </>
  );
}
