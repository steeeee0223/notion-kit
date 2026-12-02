import React, { useLayoutEffect, useRef, useState } from "react";

import { cn } from "@notion-kit/cn";
import { useInputField } from "@notion-kit/hooks";
import { Icon } from "@notion-kit/icons";
import { TableViewMenuPage, type DatabaseView } from "@notion-kit/table-hook";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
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

import { useDatabaseCtx, type DatabaseCtx } from "./database-context";
import { getViewName, ViewIcon, ViewMeta } from "./view-meta";

/**
 * Fits the leading tabs into the container and keeps the active tab visible.
 * Hidden tabs stay mounted out of flow so their widths remain measurable.
 */
function useVisibleViewIds(views: DatabaseView[], activeViewId: string) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visibleIds, setVisibleIds] = useState<string[] | null>(null);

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
  }, [views, activeViewId]);

  return { containerRef, visibleIds };
}

/**
 * @summary The view tabs of a database
 */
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
          return active ? (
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

/**
 * @summary The menu of the active view tab
 */
function ViewTabMenu({
  database,
  view,
  ...props
}: ViewMenuProps & Omit<React.ComponentProps<typeof TabsTrigger>, "value">) {
  const { table } = useTableViewCtx();
  const [open, setOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const openTableMenu = (page: TableViewMenuPage | null) => {
    setOpen(false);
    table.setTableMenuState({ open: true, page });
  };

  return (
    <DropdownMenu
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setRenaming(false);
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
            onUpdate={() => setOpen(false)}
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
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [editingViewId, setEditingViewId] = useState<string | null>(null);
  const editingView = database.database.views.find(
    ({ id }) => id === editingViewId,
  );
  const close = () => setOpen(false);

  const root = (
    <DropdownMenu
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (nextOpen) return;
        setQuery("");
        setEditingViewId(null);
      }}
    >
      <DropdownMenuTrigger
        render={
          hiddenCount > 0 ? (
            <Button variant="hint" aria-label="More views">
              {hiddenCount} more...
            </Button>
          ) : (
            <Button
              variant="nav-icon"
              aria-label="Add view"
              className="[&_svg]:fill-current"
            >
              <Icon.Plus />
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
            query={query}
            onEdit={setEditingViewId}
            onClose={close}
          />
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return editingView ? (
    root
  ) : (
    <DropdownMenuFilter value={query} onValueChange={setQuery} filter={null}>
      {root}
    </DropdownMenuFilter>
  );
}

interface ViewListMenuProps {
  database: DatabaseCtx;
  query: string;
  onEdit: (viewId: string) => void;
  onClose: () => void;
}

function ViewListMenu({ database, query, onEdit, onClose }: ViewListMenuProps) {
  const { contains } = DropdownMenu.useFilter();
  const { views } = database.database;
  const filteredViews = views.filter((view) =>
    contains(getViewName(view), query),
  );

  return (
    <>
      <DropdownMenuInput
        aria-label="Search views"
        placeholder="Search for a view..."
      />
      <DropdownMenuList className="max-h-none overflow-visible">
        <div className="max-h-75 overflow-x-hidden overflow-y-auto">
          {filteredViews.length > 0 && (
            <DropdownMenuGroup>
              <Sortable.Root
                disabled={query.length > 0}
                onDragEnd={database.handleViewDragEnd}
              >
                <Sortable.List>
                  {filteredViews.map((view) => (
                    <ViewItem
                      key={view.id}
                      index={views.indexOf(view)}
                      draggable={query.length === 0}
                      view={view}
                      active={view.id === database.activeView.id}
                      onClick={() => {
                        database.setActiveView(view.id);
                        onClose();
                      }}
                      onEdit={() => onEdit(view.id)}
                    />
                  ))}
                </Sortable.List>
              </Sortable.Root>
            </DropdownMenuGroup>
          )}
          {filteredViews.length === 0 && (
            <div className="flex min-h-7 items-center px-3 py-2 text-start text-sm/tight text-muted">
              No results
            </div>
          )}
        </div>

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
      </DropdownMenuList>
    </>
  );
}

interface ViewItemProps {
  active: boolean;
  draggable: boolean;
  index: number;
  view: DatabaseView;
  onClick: () => void;
  onEdit: () => void;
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
            <Sortable.Handle
              key="drag-handle"
              aria-label={`Move ${name}`}
              className={cn("mr-2 hidden h-6 w-4.5", draggable && "flex")}
            />,
            <React.Fragment key="icon">
              <ViewIcon view={view} className="block size-4 shrink-0" />
            </React.Fragment>,
          ]}
          className="*:data-[slot=menu-item-body]:leading-normal"
        />
      }
    >
      {active && <MenuItemCheck />}
      <MenuItemAction className="ml-1.5 flex items-center text-muted [&_svg]:fill-current">
        <Button
          tabIndex={0}
          aria-label={`Edit ${name}`}
          variant="hint"
          className="size-6 p-0"
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
        >
          <Icon.Dots />
        </Button>
      </MenuItemAction>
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
