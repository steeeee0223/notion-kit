import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type {
  ColumnDefs,
  PropertiesResourceAction,
  ResourceChangeHandler,
  Row,
} from "@notion-kit/table-hook";
import type { RelationConfig } from "@notion-kit/table-hook/plugins";

import { MenuSurfaceObject } from "@/__tests__/component-objects/menu-surface";
import { RelatedToMenuObject } from "@/__tests__/component-objects/relation-menus";
import {
  renderTableView,
  type TableViewProps,
} from "@/__tests__/component-objects/render-table-view";
import { mockResizeObserver } from "@/__tests__/mock";

mockResizeObserver();

const titleOnly: ColumnDefs = [{ id: "title", name: "Name", type: "title" }];
const rows: Row[] = [
  {
    id: "order",
    createdAt: 0,
    lastEditedAt: 0,
    properties: { title: { id: "order-title", value: "Order" } },
  },
];

async function openRelatedToMenu(props: Partial<TableViewProps> = {}) {
  const onPropertiesChange =
    vi.fn<ResourceChangeHandler<ColumnDefs, PropertiesResourceAction>>();
  const table = renderTableView({
    properties: titleOnly,
    data: rows,
    onPropertiesChange,
    ...props,
  });
  const settings = await table.openViewSettings();
  const properties = await settings.openProperties();
  const types = await properties.openNewProperty();
  await table.user.click(types.type("Relation"));
  const relatedTo = await RelatedToMenuObject.find(table.user);
  return { table, relatedTo, onPropertiesChange };
}

function lastProperties(
  callback: ReturnType<
    typeof vi.fn<ResourceChangeHandler<ColumnDefs, PropertiesResourceAction>>
  >,
) {
  return callback.mock.lastCall?.[0].next ?? [];
}

describe("relation setup", () => {
  it("lists this table as suggested and other databases as existing", async () => {
    const { relatedTo } = await openRelatedToMenu({
      propertySources: {
        databases: [
          { id: "projects", name: "Projects", properties: titleOnly, rows: [] },
        ],
      },
    });

    expect(relatedTo.dataSources("Suggested")).toEqual(["This table"]);
    expect(relatedTo.dataSources("Existing data sources")).toEqual([
      "Projects",
    ]);
  });

  it("adds the relation with its name and limit only after Add relation", async () => {
    const { table, relatedTo, onPropertiesChange } = await openRelatedToMenu({
      propertySources: {
        databases: [
          { id: "projects", name: "Projects", properties: titleOnly, rows: [] },
        ],
      },
    });

    const newRelation = await relatedTo.choose("Projects");
    expect(newRelation.nameInput()).toHaveValue("Projects");
    expect(
      lastProperties(onPropertiesChange).find(({ type }) => type === "relation")
        ?.config,
    ).toMatchObject({ databaseId: "" });

    await newRelation.rename("Owner project");
    newRelation.item("Limit").focus();
    await table.user.keyboard("{ArrowRight}");
    await table.user.click(
      await screen.findByRole("menuitemradio", { name: "1 row" }),
    );
    const edit = await newRelation.add();

    expect(
      lastProperties(onPropertiesChange).find(
        ({ type }) => type === "relation",
      ),
    ).toMatchObject({
      name: "Owner project",
      config: { databaseId: "projects", limit: "one" },
    });
    expect(edit.item("Related to")).toHaveAttribute("aria-disabled", "true");
    expect(edit.item("Related to")).toHaveTextContent("Projects");
  });

  it("creates the reverse property when two-way is on for this table", async () => {
    const { table, relatedTo, onPropertiesChange } = await openRelatedToMenu();

    const newRelation = await relatedTo.choose("This table");
    await table.user.click(newRelation.twoWaySwitch());
    await newRelation.add();

    const properties = lastProperties(onPropertiesChange);
    const relation = properties.find(({ name }) => name === "This table");
    const reverse = properties.find(
      ({ id, type }) => type === "relation" && id !== relation?.id,
    );
    expect(relation?.config).toMatchObject({
      databaseId: "self",
      reciprocalPropertyId: reverse?.id,
    });
    expect(reverse?.config).toMatchObject({
      databaseId: "self",
      reciprocalPropertyId: relation?.id,
    });
  });

  it("names the reverse property of a two-way relation to another data source", async () => {
    const { table, relatedTo, onPropertiesChange } = await openRelatedToMenu({
      propertySources: {
        databases: [
          { id: "projects", name: "Projects", properties: titleOnly, rows: [] },
        ],
      },
    });

    const newRelation = await relatedTo.choose("Projects");
    await table.user.click(newRelation.twoWaySwitch());
    await newRelation.add();

    const properties = lastProperties(onPropertiesChange);
    const relation = properties.find(({ name }) => name === "Projects");
    expect(relation?.config).toMatchObject({
      databaseId: "projects",
      reciprocalPropertyId: expect.any(String) as unknown,
    });
    // The host adds the reverse property to the other data source.
    expect(properties.filter(({ type }) => type === "relation")).toHaveLength(
      1,
    );
  });
});

it("turns on two-way for an existing relation and fills the reverse links", async () => {
  const onPropertiesChange =
    vi.fn<ResourceChangeHandler<ColumnDefs, PropertiesResourceAction>>();
  const table = renderTableView({
    properties: [
      ...titleOnly,
      {
        id: "related",
        name: "Related",
        type: "relation",
        config: { databaseId: "self", limit: "one" } satisfies RelationConfig,
      },
    ],
    data: [
      {
        ...rows[0]!,
        properties: {
          ...rows[0]!.properties,
          related: {
            id: "order-related",
            value: [{ id: "item", name: "Train ticket" }],
          },
        },
      },
      {
        id: "item",
        createdAt: 0,
        lastEditedAt: 0,
        properties: { title: { id: "item-title", value: "Train ticket" } },
      },
    ],
    onPropertiesChange,
  });

  await table.clickButton("Related");
  const menu = await MenuSurfaceObject.findByItem(table.user, "Edit property");
  menu.item("Edit property").focus();
  await table.user.keyboard("{ArrowRight}");
  const settings = await MenuSurfaceObject.findByItem(
    table.user,
    /Two-way relation/,
  );
  settings.item(/Two-way relation/).focus();
  await table.user.keyboard("{ArrowRight}");
  await table.user.click(
    await screen.findByRole("menuitemcheckbox", { name: "Two-way relation" }),
  );
  const name = await screen.findByRole("textbox", {
    name: "Related property on This table",
  });
  await table.user.clear(name);
  await table.user.type(name, "Referenced by");
  await table.user.tab();
  await table.clickOutside();

  const reverse = lastProperties(onPropertiesChange).find(
    ({ name }) => name === "Referenced by",
  );
  expect(reverse).toMatchObject({
    type: "relation",
    config: { reciprocalPropertyId: "related" },
  });
  await waitFor(() =>
    expect(
      within(table.propertyCell(/^Train ticket/, reverse!.id)).getByText(
        "Order",
      ),
    ).toBeVisible(),
  );
});
