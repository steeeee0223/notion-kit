import { SelectableObject } from "./component-objects/selectable";
import { expect, test } from "./fixtures";

test.beforeEach(async ({ page }) => {
  await page.goto("/selectable");
  const list = new SelectableObject(page);
  await expect(list.items("list")).toHaveCount(4);
});
test("Marquee selects two items without starting drag and Escape cancels a group drag", async ({
  page,
}) => {
  const list = new SelectableObject(page);
  await list.moveTo(list.container("list"), 5, 5);
  await page.mouse.down();
  await list.moveTo(list.item("B"), 100, 20);
  await expect(page.locator("[data-marquee]")).toBeVisible();
  await expect(page.getByLabel("Dragging")).toBeEmpty();
  await page.mouse.up();
  await expect(list.selectedItems).toHaveCount(2);
  await list.startDrag("B");
  await expect(page.getByLabel("Dragging")).toHaveText("A,B");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(page.getByLabel("Committed")).toBeEmpty();
  await expect(page.getByLabel("Dragging")).toBeEmpty();
});
for (const id of ["B", "D"])
  for (const direction of ["above", "below"]) {
    test(`Moving B and D via ${id} ${direction} C preserves document order`, async ({
      page,
    }) => {
      const list = new SelectableObject(page);
      for (const key of ["D", "B"])
        await list.item(key).click({ modifiers: ["ControlOrMeta"] });
      await expect(list.selectedItems).toHaveCount(2);
      await list.startDrag(id);
      await expect(page.getByLabel("Dragging")).toHaveText("B,D");
      await list.moveTo(list.item("C"), 80, direction === "above" ? 3 : 45);
      await expect(page.getByLabel("Target")).toHaveText("C " + direction);
      await page.mouse.up();
      await expect(page.getByLabel("Committed")).toHaveText(
        "B,D list C " + direction,
      );
      await expect(list.items("list")).toHaveText(
        direction === "above" ? ["A", "B", "D", "C"] : ["A", "C", "B", "D"],
      );
    });
  }
test("Five directions and the seven pixel boundary across containers", async ({
  page,
}) => {
  const list = new SelectableObject(page);
  await list.startDrag("A");
  for (const [x, y, dir] of [
    [220, 6, "above"],
    [220, 7, "onto"],
    [-4, 70, "left"],
    [388, 70, "right"],
    [220, 142, "below"],
  ] as const) {
    await list.moveTo(list.target("panel"), x, y);
    await expect(page.getByLabel("Target")).toHaveText("panel " + dir);
  }
  await page.mouse.up();
  await expect(page.getByLabel("Committed")).toHaveText("A board panel below");
});
test("Horizontal movement changes indentation hints on a shared edge", async ({
  page,
}) => {
  const list = new SelectableObject(page);
  await list.startDrag("A");
  await list.moveTo(list.target("outer"), 150, 64);
  await expect(page.getByLabel("Target")).toHaveText("inner below outer");
  await expect(page.locator("[data-drop-indicator][data-hint]")).toHaveCount(1);
  await list.moveTo(list.target("outer"), 10, 64);
  await expect(page.getByLabel("Target")).toHaveText("outer below");
  await page.mouse.up();
  await expect(page.getByLabel("Committed")).toHaveText("A board outer below");
});
test("Stationary pointer scrolls and commits the last visible row", async ({
  page,
}) => {
  const list = new SelectableObject(page);
  await list.startDrag("A");
  await list.moveTo(page.locator("[data-selectable-scroll]"), 200, 190);
  await expect(page.getByLabel("Target")).toHaveText("row-17 below");
  await page.mouse.up();
  await expect(page.getByLabel("Committed")).toHaveText("A board row-17 below");
});
test("Handle lifts only the selected ancestor and target callback owns the drop", async ({
  page,
}) => {
  const list = new SelectableObject(page);
  await list.item("folder").click({ position: { x: 10, y: 10 } });
  await list.item("child").click({ modifiers: ["ControlOrMeta"] });
  await expect(list.selectedItems).toHaveCount(2);
  const handle = page.getByRole("button", { name: "Move folder" });
  await list.moveTo(handle, 5, 5);
  await page.mouse.down();
  await list.moveTo(list.target("archive"), 60, 20);
  await expect(page.getByLabel("Dragging")).toHaveText("folder");
  await expect(page.getByLabel("Target")).toHaveText("archive onto");
  await page.keyboard.down("Alt");
  await page.mouse.up();
  await page.keyboard.up("Alt");
  await expect(page.getByLabel("Committed")).toHaveText("archive copy");
});
test("Leaving a legal target clears the indicator and prevents a stale drop", async ({
  page,
}) => {
  const list = new SelectableObject(page);
  await list.startDrag("B");
  await list.moveTo(list.target("panel"), 120, 80);
  await expect(page.getByLabel("Target")).toHaveText("panel onto");
  await page.mouse.move(5, 5, { steps: 4 });
  await expect(page.getByLabel("Target")).toBeEmpty();
  await expect(page.locator("[data-drop-indicator]")).toHaveCount(0);
  await page.mouse.up();
  await expect(page.getByLabel("Committed")).toBeEmpty();
});
test("Keyboard sensor lifts and cancels a focused handle", async ({ page }) => {
  const handle = page.getByRole("button", { name: "Move folder" });
  await handle.focus();
  await page.keyboard.press("Space");
  await expect(page.getByLabel("Dragging")).toHaveText("folder");
  await page.keyboard.press("Escape");
  await expect(page.getByLabel("Dragging")).toBeEmpty();
  await expect(page.getByLabel("Committed")).toBeEmpty();
});
