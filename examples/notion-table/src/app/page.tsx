"use client";

import { useMemo } from "react";
import { BookTextIcon } from "lucide-react";

import { Icon } from "@notion-kit/icons";
import {
  Database,
  DEFAULT_PLUGINS,
  person,
  photonPlaceSources,
  type DatabaseAction,
  type DatabaseState,
  type DatabaseTableAction,
  type DataResourceAction,
  type PropertiesResourceAction,
  type ResourceChange,
  type TableViewState,
} from "@notion-kit/table-view";
import {
  Button,
  ThemeToggle,
  TooltipPreset as Tooltip,
  TooltipProvider,
} from "@notion-kit/ui/primitives";

import { ViewHistory } from "@/components/view-history";
import { systemAccount, useVisitorAccount } from "@/lib/accounts";
import { defaultDatabase, TASKS_SOURCE_ID } from "@/lib/database";
import { useTableWithEditLogs } from "@/lib/use-table-with-edit-logs";

import "@/lib/maplibre-worker";

function isDataAction(
  action: DatabaseTableAction,
): action is DataResourceAction {
  return action.type.startsWith("data.");
}

function isPropertiesAction(
  action: DatabaseTableAction,
): action is PropertiesResourceAction {
  return action.type.startsWith("properties.");
}

export default function Page() {
  const {
    onSortingChange,
    onGroupingChange,
    onDataChange,
    onPropertiesChange,
    onViewChange,
    fetchTableEditLogs,
    fetchRowEditLogs,
  } = useTableWithEditLogs();
  /** Edit logs in this example only record the Tasks data source. */
  const onDatabaseChange = ({
    next,
    action,
  }: ResourceChange<DatabaseState, DatabaseAction>) => {
    if (action.type !== "database.table.change") return;
    const { dataSourceId, viewId, action: tableAction } = action.payload;
    if (dataSourceId !== TASKS_SOURCE_ID) return;
    const source = next.dataSources.find(({ id }) => id === dataSourceId)!;
    if (isDataAction(tableAction)) {
      onDataChange({ next: source.data, action: tableAction });
    } else if (isPropertiesAction(tableAction)) {
      onPropertiesChange({ next: source.properties, action: tableAction });
    } else {
      const view = next.views.find(({ id }) => id === viewId)!;
      onViewChange({ next: view.view as TableViewState, action: tableAction });
    }
  };
  const visitor = useVisitorAccount();
  const plugins = useMemo(
    () => ({
      data: DEFAULT_PLUGINS.data,
      ui: DEFAULT_PLUGINS.ui.map((plugin) =>
        plugin.id === "person"
          ? person({ accounts: visitor ? [visitor] : [] })
          : plugin,
      ),
    }),
    [visitor],
  );
  const propertySources = useMemo(
    () => ({
      ...photonPlaceSources,
      people: visitor ? [systemAccount, visitor] : [systemAccount],
      currentActor: systemAccount,
    }),
    [visitor],
  );

  const openLink = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <TooltipProvider>
      <main className="relative flex h-screen w-screen flex-col items-center justify-center gap-10 bg-main p-10">
        <div className="absolute top-10 right-10 z-10 flex items-center gap-2">
          <Tooltip description="Change theme">
            {/* The toggle's sun/moon icons use fill, unlike the stroked lucide icons. */}
            <span className="flex [&_svg]:fill-current">
              <ThemeToggle />
            </span>
          </Tooltip>
          <Tooltip description="View documentation">
            <Button
              variant="nav-icon"
              onClick={() => openLink("https://notion-ui.vercel.app/docs")}
            >
              <BookTextIcon className="size-5" />
            </Button>
          </Tooltip>
          <Tooltip description="View on Github">
            <Button
              variant="nav-icon"
              onClick={() =>
                openLink("https://github.com/steeeee0223/notion-kit")
              }
            >
              <Icon.GithubLogo className="size-5" />
            </Button>
          </Tooltip>
        </div>
        <div className="text-3xl text-primary">Notion Clone - Database</div>
        <div className="relative flex max-h-150 w-screen grow flex-col justify-center">
          <div className="h-full shrink-0 overflow-auto">
            <Database
              defaultDatabase={defaultDatabase}
              onDatabaseChange={onDatabaseChange}
              fetchTableEditLogs={fetchTableEditLogs}
              fetchRowEditLogs={fetchRowEditLogs}
              plugins={plugins}
              propertySources={propertySources}
            >
              <ViewHistory
                onSortingChange={onSortingChange}
                onGroupingChange={onGroupingChange}
              />
            </Database>
          </div>
        </div>
      </main>
    </TooltipProvider>
  );
}
