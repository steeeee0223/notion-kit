import {
  createTableViewState,
  type DatabaseState,
} from "@notion-kit/table-view";

import { mockData, mockProps } from "./data";

export const TASKS_SOURCE_ID = "tasks";

export const defaultDatabase: DatabaseState = {
  views: [
    {
      id: "all-tasks",
      name: "All tasks",
      dataSourceId: TASKS_SOURCE_ID,
      view: createTableViewState(),
    },
    {
      id: "board",
      name: "Board",
      dataSourceId: TASKS_SOURCE_ID,
      view: createTableViewState("board"),
    },
    {
      id: "calendar",
      name: "Calendar",
      dataSourceId: TASKS_SOURCE_ID,
      view: {
        ...createTableViewState("calendar"),
        dateView: { range: "monthly", datePropertyId: "col-6" },
      },
    },
    {
      id: "map",
      name: "Map",
      dataSourceId: TASKS_SOURCE_ID,
      view: {
        ...createTableViewState("map"),
        mapView: { locationPropertyId: "place" },
      },
    },
    {
      id: "notes",
      name: "Notes",
      dataSourceId: "notes",
      view: createTableViewState(),
    },
  ],
  dataSources: [
    {
      id: TASKS_SOURCE_ID,
      name: "Tasks",
      properties: mockProps,
      data: mockData,
    },
    {
      id: "notes",
      name: "Notes",
      properties: [
        { id: "title", name: "Name", type: "title" },
        { id: "summary", name: "Summary", type: "text", width: "320px" },
      ],
      data: [
        {
          id: "note-1",
          properties: {
            title: { id: "note-1-title", value: "Release checklist" },
            summary: { id: "note-1-summary", value: "Steps before 1.3.0" },
          },
          createdAt: Date.UTC(2026, 10, 1),
          lastEditedAt: Date.UTC(2026, 10, 1),
        },
        {
          id: "note-2",
          properties: {
            title: { id: "note-2-title", value: "Meeting notes" },
            summary: { id: "note-2-summary", value: "Views and data sources" },
          },
          createdAt: Date.UTC(2026, 10, 2),
          lastEditedAt: Date.UTC(2026, 10, 2),
        },
      ],
    },
  ],
};
