import { useState } from "react";
import { v4 } from "uuid";

import { Icon } from "@notion-kit/icons";
import {
  applyRelationChanges,
  getRelatedDatabase,
  getRelationChanges,
  TableViewMenuPage,
  type RelatedDatabase,
} from "@notion-kit/table-hook";
import {
  readReferences,
  type RelationConfig,
  type RelationPlugin,
} from "@notion-kit/table-hook/plugins";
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

import { DataSourceIcon, MenuHeader } from "@/common";
import { useDatabaseCtx } from "@/database/database-context";
import { useRelatedDatabases, type useTableViewCtx } from "@/table-contexts";

import { PropertySettingMenu } from "../property-setting-menu";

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

/**
 * @summary Opens the edit-property menu of a relation
 * @param databaseId The chosen data source of a new relation; without it, the menu asks for one
 */
export function openRelationSetup(
  table: Table,
  propId: string,
  databaseId?: string,
) {
  table.setTableMenuState({
    open: true,
    page: TableViewMenuPage.EditProp,
    id: propId,
    ...(databaseId !== undefined && { data: { [DRAFT_KEY]: databaseId } }),
  });
}

/** Whether the edit-property page shows the searchable related-to step. */
export function isRelationTargetStep(table: Table, menu: TableMenuState) {
  if (menu.page !== TableViewMenuPage.EditProp || !menu.id) return false;
  const info = table.atoms.columnsInfo.get()[menu.id];
  return (
    info?.type === "relation" &&
    !(info.config as RelationConfig | undefined)?.databaseId &&
    getDraftDatabaseId(menu) === undefined
  );
}

/** Adds the reverse property of a relation to this table and returns its ID. */
function createReciprocalRelation(
  table: Table,
  propId: string,
  databaseId: string,
  name: string,
) {
  const id = v4();
  table.addColumnInfo({
    id,
    name: table.generateUniqueColumnName(name),
    type: "relation",
    config: {
      databaseId,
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
  const renderItem = (item: RelatedDatabase) => (
    <DropdownMenuItem
      key={item.id}
      closeOnClick={false}
      icon={<DataSourceIcon icon={item.icon} />}
      label={item.name}
      onClick={() => openRelationSetup(table, propId, item.id)}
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
            <DataSourceIcon icon={target.icon} inline />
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
  const { table, local, propertySources } = useRelatedDatabases();
  const menu = table.getTableMenuState();
  const databaseId = getDraftDatabaseId(menu) ?? "";
  const target = getRelatedDatabase(databaseId, local, propertySources);
  const [name, setName] = useState(target?.name ?? "");
  const [limit, setLimit] = useState<RelationConfig["limit"]>("unlimited");
  const [twoWay, setTwoWay] = useState(false);
  const backToTarget = () => openRelationSetup(table, propId);

  const addRelation = () => {
    if (!target) return;
    const nextName = name.trim();
    if (nextName && nextName !== table.getColumnInfo(propId).name) {
      table.setColumnInfo(propId, {
        name: table.generateUniqueColumnName(nextName),
      });
    }
    const reciprocalPropertyId = twoWay
      ? target.id === local.id
        ? createReciprocalRelation(table, propId, local.id, local.name)
        : // `Database` adds the reverse property to the related data source.
          v4()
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
  const { table, local } = useRelatedDatabases();
  const isLocal = target.id === local.id;
  const reciprocalId = config.reciprocalPropertyId;
  const reciprocalName = target.properties.find(
    ({ id }) => id === reciprocalId,
  )?.name;
  const [reverseName, setReverseName] = useState(reciprocalName ?? local.name);

  const rename = () => {
    const name = reverseName.trim();
    if (!name || !reciprocalId || name === reciprocalName) return;
    table.setColumnInfo(reciprocalId, { name });
  };
  const toggle = () => {
    if (reciprocalId) {
      if (isLocal) table.archiveColumn(reciprocalId);
      onChange({ ...config, reciprocalPropertyId: undefined });
      return;
    }
    // `Database` adds the reverse property to other data sources.
    if (!isLocal) {
      onChange({ ...config, reciprocalPropertyId: v4() });
      return;
    }
    const reciprocalPropertyId = createReciprocalRelation(
      table,
      propId,
      local.id,
      reverseName.trim() || local.name,
    );
    onChange({ ...config, reciprocalPropertyId });
    // Link the reverse property to rows this relation already links.
    const relation = {
      ...table.getColumnInfo(propId),
      config: { ...config, reciprocalPropertyId },
    };
    const changes = getRelationChanges(
      [],
      local.rows,
      { [propId]: relation },
      local.id,
    );
    if (changes.length === 0) return;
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
            checked={Boolean(reciprocalId)}
            onCheckedChange={toggle}
          />
        </DropdownMenuGroup>
        {reciprocalId && isLocal && (
          <Field className="px-3 pb-2">
            <FieldLabel htmlFor={`reciprocal-name-${propId}`}>
              Related property on {target.name}
            </FieldLabel>
            <Input
              id={`reciprocal-name-${propId}`}
              value={reverseName}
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
  const hasManyLinks = local.rows.some(
    ({ properties }) => readReferences(properties[propId]?.value).length > 1,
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
          disabled: option.value === "one" && hasManyLinks,
        }))}
        onChange={(limit) => onChange({ ...config, limit })}
      />
      {target && <TwoWaySubmenu {...props} target={target} />}
    </>
  );
}
