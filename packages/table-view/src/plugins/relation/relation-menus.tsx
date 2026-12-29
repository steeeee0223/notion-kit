import { useState } from "react";
import { v4 } from "uuid";

import { Icon } from "@notion-kit/icons";
import {
  getRelatedDatabase,
  TableViewMenuPage,
  type RelatedDatabase,
} from "@notion-kit/table-hook";
import {
  readReferences,
  type PropertyReference,
  type RelationConfig,
  type RelationPlugin,
} from "@notion-kit/table-hook/plugins";
import {
  Button,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuEmpty,
  DropdownMenuFilterHeader,
  DropdownMenuGroup,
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
import { useRelatedDatabases, useTableViewCtx } from "@/table-contexts";

import { PropertySettingMenu } from "../property-setting-menu";

type Table = ReturnType<typeof useTableViewCtx>["table"];
type TableMenuState = ReturnType<Table["getTableMenuState"]>;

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

export function getEditPropStep(table: Table, menu: TableMenuState) {
  if (menu.page !== TableViewMenuPage.EditProp || !menu.id) return "settings";
  const info = table.atoms.columnsInfo.get()[menu.id];
  if (info?.type !== "relation") return "settings";
  const config = info.config as RelationConfig | undefined;
  if (!config || config.databaseId) return "settings";
  return getDraftDatabaseId(menu) === undefined ? "target" : "details";
}

function createReciprocalRelationId(
  table: Table,
  propId: string,
  local: RelatedDatabase,
  target: RelatedDatabase,
  name = local.name,
) {
  // Database or the host creates the reverse property in other data sources.
  if (target.id !== local.id) return v4();

  const references = new Map<string, PropertyReference[]>();
  for (const row of table.options.data) {
    for (const { id } of readReferences(row.properties[propId]?.value)) {
      const reference = { id: row.id, name: "" };
      const links = references.get(id);
      if (links) links.push(reference);
      else references.set(id, [reference]);
    }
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
    getInitialValue: (row) => references.get(row.id) ?? [],
  });
  return id;
}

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
      <DropdownMenuFilterHeader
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
        <Icon.QuestionMarkCircled className="size-3.5 fill-icoTer" />
      </TooltipPreset>
    </div>
  );
}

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
      ? createReciprocalRelationId(table, propId, local, target)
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
        <Button variant="solid:blue" size="sm" onClick={addRelation}>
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
  local,
}: RelationConfigProps & { target: RelatedDatabase; local: RelatedDatabase }) {
  const { table } = useTableViewCtx();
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
    onChange({
      ...config,
      reciprocalPropertyId: createReciprocalRelationId(
        table,
        propId,
        local,
        target,
        reverseName.trim() || local.name,
      ),
    });
  };

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger
        icon={<Icon.ArrowLeftRight />}
        label={<TwoWayLabel />}
      >
        <span className="truncate text-texTer">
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
      {target && <TwoWaySubmenu {...props} local={local} target={target} />}
    </>
  );
}
