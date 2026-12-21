"use client";

import { useMemo, useState } from "react";
import { atom, createStore, useAtomValue } from "jotai";
import { BookTextIcon } from "lucide-react";

import { Icon } from "@notion-kit/icons";
import {
  Database,
  DEFAULT_PLUGINS,
  person,
  photonPlaceSources,
  type DatabaseTableAction,
  type DatabaseUpdate,
  type DataResourceAction,
  type PropertiesResourceAction,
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

const databaseAtom = atom(defaultDatabase);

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
  const [databaseStore] = useState(createStore);
  const database = useAtomValue(databaseAtom, { store: databaseStore });
  const {
    onSortingChange,
    onGroupingChange,
    onDataChange,
    onPropertiesChange,
    onViewChange,
    fetchTableEditLogs,
    fetchRowEditLogs,
  } = useTableWithEditLogs();
  const onDatabaseChange = (update: DatabaseUpdate) => {
    const change = update(databaseStore.get(databaseAtom));
    if (!change) return;
    const { next, action } = change;
    databaseStore.set(databaseAtom, next);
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
      onViewChange({ next: view.view, action: tableAction });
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
      <main className="relative flex h-screen w-screen flex-col items-center justify-center gap-10 bg-bacPri p-10">
        <div className="absolute top-10 right-10 z-10 flex items-center gap-2">
          <Tooltip description="Change theme">
            {/* The toggle's sun/moon icons use fill, unlike the stroked lucide icons. */}
            <span className="flex [&_svg]:fill-current">
              <ThemeToggle />
            </span>
          </Tooltip>
          <Tooltip description="View documentation">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => openLink("https://notion-ui.vercel.app/docs")}
            >
              <BookTextIcon className="size-5" />
            </Button>
          </Tooltip>
          <Tooltip description="View on Github">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() =>
                openLink("https://github.com/steeeee0223/notion-kit")
              }
            >
              <Icon.GithubLogo className="size-5" />
            </Button>
          </Tooltip>
        </div>
        <div className="text-3xl text-texPri">Notion Clone - Database</div>
        <div className="relative flex max-h-150 w-screen grow flex-col justify-center">
          <div className="h-full shrink-0 overflow-auto">
            <Database
              database={database}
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
