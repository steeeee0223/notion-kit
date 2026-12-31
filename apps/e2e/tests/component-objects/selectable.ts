import type { Locator, Page } from "@playwright/test";

export class SelectableObject {
  constructor(readonly page: Page) {}
  container(id: string) {
    return this.page.locator(`[data-selectable-container="${id}"]`);
  }
  items(id: string) {
    return this.container(id).locator("[data-selectable-item]");
  }
  get selectedItems() {
    return this.page.locator("[data-selected]");
  }
  item(id: string) {
    return this.page.locator(`[data-selectable-item="${id}"]`);
  }
  target(id: string) {
    return this.page.locator(`[data-drop-target="${id}"]`);
  }
  async moveTo(el: Locator, x: number, y: number) {
    const rect = await el.boundingBox();
    if (!rect) throw Error("Expected visible target");
    await this.page.mouse.move(rect.x + x, rect.y + y, { steps: 6 });
  }
  async startDrag(id: string) {
    await this.moveTo(this.item(id), 40, 20);
    await this.page.mouse.down();
    await this.moveTo(this.item(id), 60, 20);
  }
}
