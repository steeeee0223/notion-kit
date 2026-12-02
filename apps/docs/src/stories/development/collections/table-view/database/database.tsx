import { useState } from "react";
import { DatabaseIcon } from "lucide-react";

import {
  createTableViewState,
  Database as DatabaseView,
  photonPlaceSources,
  type DatabaseState,
} from "@notion-kit/table-view";

import { mockData, mockEditLogs, mockProps } from "./data";
import { ViewWrapper } from "./view-wrapper";

const defaultDatabase: DatabaseState = {
  views: [
    {
      id: "members-table",
      name: "Members",
      dataSourceId: "members",
      view: createTableViewState(),
    },
    {
      id: "members-board",
      name: "Board",
      dataSourceId: "members",
      view: createTableViewState("board"),
    },
  ],
  dataSources: [
    {
      id: "members",
      name: "Members",
      properties: [
        ...mockProps,
        { id: "place", name: "Place", type: "location" },
      ],
      data: mockData,
    },
  ],
};

export const Database = () => {
  const [database, setDatabase] = useState(defaultDatabase);
  return (
    <div className="relative mt-1 w-full">
      <div className="mx-1 flex items-center gap-1 pb-2">
        <DatabaseIcon className="relative size-6 shrink-0" />
        <div className="w-full max-w-full text-[22px] font-bold wrap-break-word whitespace-pre-wrap caret-primary">
          Title
        </div>
      </div>
      <ViewWrapper>
        <DatabaseView
          {...mockEditLogs}
          database={database}
          onDatabaseChange={(update) =>
            setDatabase((previous) => update(previous)?.next ?? previous)
          }
          propertySources={photonPlaceSources}
        />
        <p className="text-xs text-secondary">
          Place search uses Photon and{" "}
          <a
            className="underline"
            href="https://www.openstreetmap.org/copyright"
          >
            OpenStreetMap data
          </a>
          .
        </p>
      </ViewWrapper>
    </div>
  );
};
