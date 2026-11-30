"use client";

import { useMemo } from "react";
import { BookTextIcon } from "lucide-react";

import { Icon } from "@notion-kit/icons";
import {
  DEFAULT_PLUGINS,
  person,
  photonPlaceSources,
  TableView,
} from "@notion-kit/table-view";
import {
  Button,
  ThemeToggle,
  TooltipPreset as Tooltip,
  TooltipProvider,
} from "@notion-kit/ui/primitives";

import { ViewHistory } from "@/components/view-history";
import { systemAccount, useVisitorAccount } from "@/lib/accounts";
import { useTableWithEditLogs } from "@/lib/use-table-with-edit-logs";

import "@/lib/maplibre-worker";

export default function Page() {
  const { onSortingChange, onGroupingChange, ...table } =
    useTableWithEditLogs();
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
            <ThemeToggle />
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
        <div className="text-3xl text-primary">Notion Clone - Table View</div>
        <div className="relative flex max-h-150 w-screen grow flex-col justify-center">
          <div className="h-full shrink-0 overflow-auto">
            <TableView
              {...table}
              plugins={plugins}
              propertySources={propertySources}
            >
              <ViewHistory
                onSortingChange={onSortingChange}
                onGroupingChange={onGroupingChange}
              />
            </TableView>
          </div>
        </div>
      </main>
    </TooltipProvider>
  );
}
