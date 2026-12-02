"use client";

import { useState } from "react";

import {
  createTableViewState,
  Database,
  type DatabaseState,
} from "@notion-kit/table-view";

const initialDatabase: DatabaseState = {
  views: [
    {
      id: "tasks-table",
      name: "Tasks",
      dataSourceId: "tasks",
      view: createTableViewState(),
    },
    {
      id: "tasks-list",
      name: "Task list",
      dataSourceId: "tasks",
      view: createTableViewState("list"),
    },
    {
      id: "notes-table",
      name: "Notes",
      dataSourceId: "notes",
      view: createTableViewState(),
    },
  ],
  dataSources: [
    {
      id: "tasks",
      name: "Tasks",
      properties: [
        { id: "title", name: "Task", type: "title" },
        { id: "done", name: "Done", type: "checkbox" },
      ],
      data: [
        { id: "design", title: "Review the design", done: true },
        { id: "docs", title: "Write the release notes", done: false },
        { id: "release", title: "Publish the release", done: false },
      ].map(({ id, title, done }) => ({
        id,
        createdAt: 0,
        lastEditedAt: 0,
        properties: {
          title: { id: `${id}-title`, value: title },
          done: { id: `${id}-done`, value: done },
        },
      })),
    },
    {
      id: "notes",
      name: "Notes",
      properties: [{ id: "title", name: "Note", type: "title" }],
      data: [
        {
          id: "kickoff",
          createdAt: 0,
          lastEditedAt: 0,
          properties: {
            title: { id: "kickoff-title", value: "Release kickoff" },
          },
        },
      ],
    },
  ],
};

export default function TableViewDatabase() {
  const [database, setDatabase] = useState(initialDatabase);

  return (
    <div className="w-full min-w-0">
      <Database
        database={database}
        onDatabaseChange={(update) => {
          setDatabase((previous) => update(previous)?.next ?? previous);
        }}
      />
    </div>
  );
}
