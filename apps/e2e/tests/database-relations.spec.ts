import { TableViewObject } from "./component-objects/table-view";
import { expect, test } from "./fixtures";

test("shows a row created from a relation cell in its data source view", async ({
  page,
}) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  const table = await TableViewObject.open(page, "database");

  await table.propertyCellEditor("Task A", "notes").createRelatedRow("Note B");
  await page.keyboard.press("Escape");
  await expect(table.propertyCell("Task A", "notes")).toHaveText("Note B");

  await table.viewTab("All notes").click();

  await expect(table.row("Note B")).toBeVisible();
  await expect(table.row("Note A")).toBeVisible();
  expect(errors).toEqual([]);
});
