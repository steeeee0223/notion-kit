import React, { useLayoutEffect, useRef } from "react";

import { cn } from "@notion-kit/cn";
import { useInputField } from "@notion-kit/hooks";
import { Icon } from "@notion-kit/icons";
import { TableViewMenuPage, type DatabaseView } from "@notion-kit/table-hook";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuEmpty,
  DropdownMenuFilter,
  DropdownMenuGroup,
  DropdownMenuInput,
  DropdownMenuItem,
  DropdownMenuList,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Input,
  MenuItemAction,
  MenuItemCheck,
  MenuItemSelect,
  Sortable,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@notion-kit/ui/primitives";

import { MenuHeader } from "@/common";
import { useTableViewCtx } from "@/table-contexts";

import {
  useDatabaseCtx,
  useDatabaseUiState,
  type DatabaseCtx,
} from "./database-context";
import { getViewName, ViewIcon, ViewMeta } from "./view-meta";

/**
 * Fits the leading tabs into the container and keeps the active tab visible.
 * Hidden tabs stay mounted out of flow so their widths remain measurable.
 */
function useVisibleViewIds(views: DatabaseView[], activeViewId: string) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visibleIds, setVisibleIds] = useDatabaseUiState<string[] | null>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const measure = () => {
      const tabs = container.querySelectorAll<HTMLElement>("[data-view-id]");
      const widths = new Map(
        Array.from(tabs, (tab) => [tab.dataset.viewId, tab.offsetWidth]),
      );
      const menuWidth =
        (container.lastElementChild as HTMLElement | null)?.offsetWidth ?? 0;
      let remaining =
        container.clientWidth - menuWidth - (widths.get(activeViewId) ?? 0);
      let fits = true;
      const ids = views.flatMap(({ id }) => {
        if (id === activeViewId) return [id];
        remaining -= widths.get(id) ?? 0;
        fits &&= remaining >= 0;
        return fits ? [id] : [];
      });
      setVisibleIds((prev) =>
        prev?.length === ids.length && prev.every((id, i) => id === ids[i])
          ? prev
          : ids,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    // The "N more" trigger widens once tabs overflow, which shrinks the space.
    const menu = container.lastElementChild;
    if (menu) observer.observe(menu);
    return () => observer.disconnect();
  }, [views, activeViewId, setVisibleIds]);

  return { containerRef, visibleIds };
}

export function ViewTabs() {
  const database = useDatabaseCtx();
  if (!database) return null;
  return <ViewTabsContent database={database} />;
}

function ViewTabsContent({ database }: { database: DatabaseCtx }) {
  const { views } = database.database;
  const activeViewId = database.activeView.id;
  const { containerRef, visibleIds } = useVisibleViewIds(views, activeViewId);
  const isHidden = (viewId: string) =>
    visibleIds !== null && !visibleIds.includes(viewId);

  return (
    <Tabs
      ref={containerRef}
      value={activeViewId}
      onValueChange={database.setActiveView}
      className="flex min-w-0 flex-1 items-center gap-1"
    >
      <TabsList
        aria-label="Views"
        className="relative w-auto min-w-0 overflow-hidden px-0 data-[orientation=horizontal]:border-b-0"
      >
        {views.map((view) => {
          const active = view.id === activeViewId;
          const props = {
            "data-view-id": view.id,
            // The active tab truncates only once it is the last visible tab,
            // so measured widths stay natural while other tabs still fit.
            className: cn(
              active && visibleIds?.length === 1
                ? "min-w-0 *:min-w-0"
                : "shrink-0",
              isHidden(view.id) && "invisible absolute",
            ),
          };
          return active && database.canEdit ? (
            <ViewTabMenu
              key={view.id}
              database={database}
              view={view}
              {...props}
            />
          ) : (
            <TabsTrigger key={view.id} value={view.id} {...props}>
              <ViewLabel view={view} />
            </TabsTrigger>
          );
        })}
      </TabsList>
      <ViewsMenu
        database={database}
        hiddenCount={visibleIds ? views.length - visibleIds.length : 0}
      />
    </Tabs>
  );
}

function ViewLabel({ view }: { view: DatabaseView }) {
  return (
    <>
      <ViewIcon view={view} />
      <span className="truncate">{getViewName(view)}</span>
    </>
  );
}

interface ViewMenuProps {
  database: DatabaseCtx;
  view: DatabaseView;
}

function ViewTabMenu({
  database,
  view,
  ...props
}: ViewMenuProps & Omit<React.ComponentProps<typeof TabsTrigger>, "value">) {
  const { table } = useTableViewCtx();
  const actionsRef: React.ComponentProps<typeof DropdownMenu>["actionsRef"] =
    useRef(null);
  const [renaming, setRenaming] = useDatabaseUiState(false);
  const openTableMenu = (page: TableViewMenuPage | null) => {
    table.setTableMenuState({ open: true, page });
  };

  return (
    <DropdownMenu
      actionsRef={actionsRef}
      onOpenChange={(open) => {
        if (!open) setRenaming(false);
      }}
    >
      <DropdownMenuTrigger
        render={
          <TabsTrigger {...props} value={view.id}>
            <ViewLabel view={view} />
          </TabsTrigger>
        }
      />
      <DropdownMenuContent align="start" side="bottom" className="w-60">
        {renaming ? (
          <ViewNameInput
            database={database}
            view={view}
            onUpdate={() => actionsRef.current?.close()}
          />
        ) : (
          <>
            <DropdownMenuGroup>
              <DropdownMenuItem
                closeOnClick={false}
                icon={<Icon.PencilLine />}
                label="Rename"
                onClick={() => setRenaming(true)}
              />
              <DropdownMenuItem
                icon={<Icon.PaintBrush />}
                label="Display as"
                onClick={() => openTableMenu(TableViewMenuPage.Layout)}
              >
                <MenuItemSelect />
              </DropdownMenuItem>
              <DropdownMenuItem
                icon={<Icon.Sliders />}
                label="Edit view"
                onClick={() => openTableMenu(null)}
              />
              <DropdownMenuItem
                icon={<Icon.PathRoundEnds />}
                label="Source"
                onClick={() => openTableMenu(TableViewMenuPage.Source)}
              >
                <MenuItemSelect>
                  {database.activeDataSource.name}
                </MenuItemSelect>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <ViewActions database={database} view={view} />
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

interface ViewNameInputProps extends ViewMenuProps {
  onUpdate?: () => void;
}

function ViewNameInput({ database, view, onUpdate }: ViewNameInputProps) {
  const nameField = useInputField({
    id: "view-name",
    initialValue: getViewName(view),
    onUpdate: (name) => {
      database.updateView(view.id, { name });
      onUpdate?.();
    },
  });

  return (
    <div className="px-3 py-1">
      <Input {...nameField.props} aria-label="View name" />
    </div>
  );
}

function ViewActions({ database, view }: ViewMenuProps) {
  return (
    <DropdownMenuGroup>
      <DropdownMenuItem
        icon={<Icon.Duplicate />}
        label="Duplicate view"
        onClick={() => database.duplicateView(view.id)}
      />
      <DropdownMenuItem
        variant="error"
        icon={<Icon.Trash />}
        label="Delete view"
        disabled={database.database.views.length <= 1}
        onClick={() => database.deleteView(view.id)}
      />
    </DropdownMenuGroup>
  );
}

interface ViewsMenuProps {
  database: DatabaseCtx;
  hiddenCount: number;
}

function ViewsMenu({ database, hiddenCount }: ViewsMenuProps) {
  const actionsRef: React.ComponentProps<typeof DropdownMenu>["actionsRef"] =
    useRef(null);
  const [query, setQuery] = useDatabaseUiState("");
  const [editingViewId, setEditingViewId] = useDatabaseUiState<string | null>(
    null,
  );
  const editingView = database.database.views.find(
    ({ id }) => database.canEdit && id === editingViewId,
  );
  const close = () => actionsRef.current?.close();
  const root = (
    <DropdownMenu
      actionsRef={actionsRef}
      onOpenChange={(nextOpen) => {
        if (nextOpen) return;
        setEditingViewId(null);
      }}
    >
      <DropdownMenuTrigger
        render={
          hiddenCount > 0 ? (
            <Button variant="ghost" aria-label="More views">
              {hiddenCount} more...
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={database.canEdit ? "Add view" : "More views"}
            >
              {database.canEdit ? <Icon.Plus /> : <Icon.Dots />}
            </Button>
          )
        }
      />
      <DropdownMenuContent align="start" side="bottom" className="w-62.5">
        {editingView ? (
          <EditViewMenu
            database={database}
            view={editingView}
            onBack={() => setEditingViewId(null)}
            onClose={close}
          />
        ) : (
          <ViewListMenu
            database={database}
            isSearching={query.trim().length > 0}
            onEdit={(viewId) => {
              setQuery("");
              setEditingViewId(viewId);
            }}
          />
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <DropdownMenuFilter value={query} onValueChange={setQuery}>
      {root}
    </DropdownMenuFilter>
  );
}

interface ViewListMenuProps {
  database: DatabaseCtx;
  isSearching: boolean;
  onEdit: (viewId: string) => void;
}

function ViewListMenu({ database, isSearching, onEdit }: ViewListMenuProps) {
  const { views } = database.database;
  const draggable = database.canEdit && !isSearching;

  return (
    <>
      <DropdownMenuInput
        aria-label="Search views"
        placeholder="Search for a view..."
      />
      <DropdownMenuList>
        <DropdownMenuGroup>
          <Sortable.Root
            disabled={!draggable}
            onDragEnd={database.handleViewDragEnd}
          >
            <Sortable.List>
              {views.map((view, index) => (
                <ViewItem
                  key={view.id}
                  index={index}
                  draggable={draggable}
                  view={view}
                  active={view.id === database.activeView.id}
                  onClick={() => database.setActiveView(view.id)}
                  onEdit={database.canEdit ? () => onEdit(view.id) : undefined}
                />
              ))}
            </Sortable.List>
          </Sortable.Root>
        </DropdownMenuGroup>
        <DropdownMenuEmpty>No results</DropdownMenuEmpty>
      </DropdownMenuList>
      {database.canEdit && (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              variant="secondary"
              icon={<Icon.Plus className="size-4" />}
              label="New view"
              onClick={() =>
                database.createView(database.activeView.dataSourceId)
              }
            />
            <DropdownMenuItem
              variant="secondary"
              icon={<Icon.SquareOnSquarePlus />}
              label="New data source"
              onClick={() => database.createDataSource()}
            />
          </DropdownMenuGroup>
        </>
      )}
    </>
  );
}

interface ViewItemProps {
  active: boolean;
  draggable: boolean;
  index: number;
  view: DatabaseView;
  onClick: () => void;
  onEdit?: () => void;
}

function ViewItem({
  active,
  draggable,
  index,
  view,
  onClick,
  onEdit,
}: ViewItemProps) {
  const name = getViewName(view);

  return (
    <Sortable.Item
      id={view.id}
      index={index}
      render={
        <DropdownMenuItem
          label={name}
          onClick={onClick}
          icon={[
            draggable && (
              <Sortable.Handle
                key="drag-handle"
                aria-label={`Move ${name}`}
                className="mr-2 flex h-6 w-4.5"
              />
            ),
            <React.Fragment key="icon">
              <ViewIcon view={view} className="block size-4 shrink-0" />
            </React.Fragment>,
          ]}
          className="*:data-[slot=menu-item-body]:leading-normal"
        />
      }
    >
      {active && <MenuItemCheck />}
      {onEdit && (
        <MenuItemAction className="ml-1.5 flex items-center text-texTer [&_svg]:fill-current">
          <Button
            tabIndex={0}
            aria-label={`Edit ${name}`}
            variant="ghost"
            size="icon-xs"
            className="p-0"
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
          >
            <Icon.Dots />
          </Button>
        </MenuItemAction>
      )}
    </Sortable.Item>
  );
}

interface EditViewMenuProps extends ViewMenuProps {
  onBack: () => void;
  onClose: () => void;
}

function EditViewMenu({ database, view, onBack, onClose }: EditViewMenuProps) {
  return (
    <>
      <MenuHeader title="View settings" onBack={onBack} onClose={onClose} />
      <ViewMeta database={database} view={view} />
      <DropdownMenuSeparator />
      <ViewActions database={database} view={view} />
    </>
  );
}
