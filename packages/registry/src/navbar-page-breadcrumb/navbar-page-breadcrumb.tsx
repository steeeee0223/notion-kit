"use client";

import { useState } from "react";

import { PageBreadcrumb } from "@notion-kit/ui/navbar/presets";

const path = [
  { id: "team", title: "Team" },
  { id: "design", title: "Design" },
  { id: "research", title: "Research" },
  { id: "notes", title: "Interview notes" },
];

export default function Demo() {
  const [pageId, setPageId] = useState("notes");
  const index = path.findIndex((page) => page.id === pageId);
  const page = path[index];
  if (!page) return null;

  return (
    <PageBreadcrumb
      page={page}
      ancestors={path.slice(0, index)}
      onNavigate={setPageId}
    />
  );
}
