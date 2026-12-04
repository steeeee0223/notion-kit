"use client";

import { useRef, useState } from "react";

import { Database } from "@notion-kit/table-view";

import { createDatabaseFixture } from "../../../test-fixtures/database";

export default function DatabasePage() {
  const [database, setDatabase] = useState(createDatabaseFixture);
  // One event can send several updates; each applies to the latest result.
  const latest = useRef(database);

  return (
    <main className="min-h-screen overflow-auto bg-main py-8">
      <header className="mb-6 px-24">
        <h1 className="text-2xl font-semibold">Database</h1>
      </header>
      <Database
        database={database}
        onDatabaseChange={(update) => {
          const change = update(latest.current);
          if (!change) return;
          latest.current = change.next;
          setDatabase(change.next);
        }}
      />
    </main>
  );
}
