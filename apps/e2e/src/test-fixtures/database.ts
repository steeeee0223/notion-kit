import {
  createTableViewState,
  type DatabaseState,
} from "@notion-kit/table-view";

const DATABASE: DatabaseState = {
  views: [
    {
      id: "tasks-table",
      name: "All tasks",
      dataSourceId: "tasks",
      view: createTableViewState(),
    },
    {
      id: "notes-table",
      name: "All notes",
      dataSourceId: "notes",
      view: createTableViewState(),
    },
  ],
  dataSources: [
    {
      id: "tasks",
      name: "Tasks",
      properties: [
        { id: "title", name: "Name", type: "title" },
        {
          id: "notes",
          name: "Notes",
          type: "relation",
          config: { databaseId: "notes", limit: "unlimited" },
        },
      ],
      data: [
        {
          id: "task-a",
          properties: { title: { id: "task-a-title", value: "Task A" } },
          createdAt: 0,
          lastEditedAt: 0,
        },
      ],
    },
    {
      id: "notes",
      name: "Notes",
      properties: [
        { id: "title", name: "Name", type: "title" },
        { id: "summary", name: "Summary", type: "text" },
      ],
      data: [
        {
          id: "note-a",
          properties: {
            title: { id: "note-a-title", value: "Note A" },
            summary: { id: "note-a-summary", value: "First note" },
          },
          createdAt: 0,
          lastEditedAt: 0,
        },
      ],
    },
  ],
};

/** @summary Tasks related to notes, with one view per data source */
export function createDatabaseFixture() {
  return structuredClone(DATABASE);
}
