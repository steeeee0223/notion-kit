import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { Row } from "@notion-kit/table-hook";
import type { RelationConfig } from "@notion-kit/table-hook/plugins";

import { RelationEditorObject } from "@/__tests__/component-objects/relation-menus";
import { renderTableView } from "@/__tests__/component-objects/render-table-view";
import { mockResizeObserver } from "@/__tests__/mock";

mockResizeObserver();

function page(id: string, title: string, related: string[] = []): Row {
  return {
    id,
    createdAt: 0,
    lastEditedAt: 0,
    properties: {
      title: { id: `${id}-title`, value: title },
      related: {
        id: `${id}-related`,
        value: related.map((name) => ({ id: name.toLowerCase(), name })),
      },
    },
  };
}

function renderRelation(limit: RelationConfig["limit"] = "unlimited") {
  return renderTableView({
    properties: [
      { id: "title", name: "Name", type: "title" },
      {
        id: "related",
        name: "Related",
        type: "relation",
        config: { databaseId: "self", limit } satisfies RelationConfig,
      },
    ],
    data: [
      page("order", "Order", ["Train"]),
      page("train", "Train"),
      page("hotel", "Hotel"),
    ],
  });
}

describe("relation cell editor", () => {
  it("lists linked pages above the pages left to link", async () => {
    const table = renderRelation();

    const editor = await RelationEditorObject.open(table, "Order", "related");

    expect(editor.pages("1 selected")).toEqual(["Train"]);
    expect(editor.pages("Select more")).toEqual(["Order", "Hotel"]);
  });

  it("links and unlinks pages with the row buttons", async () => {
    const table = renderRelation();
    const editor = await RelationEditorObject.open(table, "Order", "related");

    await editor.link("Hotel");
    expect(editor.pages("2 selected")).toEqual(["Train", "Hotel"]);

    await editor.unlink("Train");
    expect(editor.pages("1 selected")).toEqual(["Hotel"]);
    expect(table.propertyCell("Order", "related")).toHaveTextContent(/^Hotel$/);
  });

  it("creates a page in the related data source from the search", async () => {
    const table = renderRelation();
    const editor = await RelationEditorObject.open(table, "Order", "related");

    await editor.create("Taxi");

    await waitFor(() => expect(table.rows(/^Taxi/)).toHaveLength(1));
    expect(editor.pages("2 selected")).toEqual(["Train", "Taxi"]);
  });

  it("replaces the linked page and closes when limited to one page", async () => {
    const table = renderRelation("one");
    const editor = await RelationEditorObject.open(table, "Order", "related");

    await editor.choose("Hotel");

    expect(
      screen.queryByRole("combobox", { name: /^Link/ }),
    ).not.toBeInTheDocument();
    expect(table.propertyCell("Order", "related")).toHaveTextContent(/^Hotel$/);
  });
});
