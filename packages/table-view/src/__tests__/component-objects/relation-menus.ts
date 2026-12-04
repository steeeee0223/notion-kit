import { screen, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";

import { MenuSurfaceObject } from "./menu-surface";
import type { TableViewObject } from "./table-view";

export class RelatedToMenuObject extends MenuSurfaceObject {
  static async find(user: UserEvent) {
    const menu = await MenuSurfaceObject.findByHeading(user, "Related to");
    return new RelatedToMenuObject(user, menu.root);
  }

  /** Data source names listed under a group label, in order. */
  dataSources(group: "Suggested" | "Existing data sources") {
    const label = within(this.root).getByText(group);
    const container = label.closest('[role="group"]');
    if (!(container instanceof HTMLElement)) {
      throw new Error(`Expected the "${group}" group`);
    }
    return within(container)
      .getAllByRole("menuitem")
      .map((item) => item.textContent);
  }

  async choose(name: string) {
    await this.user.click(this.item(name));
    return NewRelationMenuObject.find(this.user);
  }
}

export class NewRelationMenuObject extends MenuSurfaceObject {
  static async find(user: UserEvent) {
    const menu = await MenuSurfaceObject.findByHeading(user, "New relation");
    return new NewRelationMenuObject(user, menu.root);
  }

  nameInput() {
    return within(this.root).getByRole<HTMLInputElement>("textbox", {
      name: "Relation name",
    });
  }

  twoWaySwitch() {
    return within(this.root).getByRole("menuitemcheckbox", {
      name: /Two-way relation/,
    });
  }

  async rename(name: string) {
    await this.user.clear(this.nameInput());
    await this.user.type(this.nameInput(), name);
  }

  async add() {
    await this.user.click(this.button("Add relation"));
    return MenuSurfaceObject.findByHeading(this.user, "Edit property");
  }
}

export class RelationEditorObject {
  constructor(private readonly tableView: TableViewObject) {}

  static async open(
    tableView: TableViewObject,
    rowName: string | RegExp,
    propertyId: string,
  ) {
    await tableView.user.click(
      within(tableView.propertyCell(rowName, propertyId)).getByRole("button"),
    );
    await screen.findByRole("combobox", { name: /^Link/ });
    return new RelationEditorObject(tableView);
  }

  combobox() {
    return screen.getByRole("combobox", { name: /^Link/ });
  }

  /** Page names listed under a group label, in order. */
  pages(group: string) {
    const label = screen.getByText(group);
    const container = label.closest('[role="group"]');
    if (!(container instanceof HTMLElement)) {
      throw new Error(`Expected the "${group}" group`);
    }
    return within(container)
      .getAllByRole("option")
      .map((option) => option.textContent);
  }

  async search(value: string) {
    await this.tableView.user.type(this.combobox(), value);
  }

  async choose(name: string) {
    await this.tableView.user.click(
      await screen.findByRole("option", { name }),
    );
  }

  async link(name: string) {
    await this.tableView.user.click(
      screen.getByRole("button", { name: `Link page ${name}` }),
    );
  }

  async unlink(name: string) {
    await this.tableView.user.click(
      screen.getByRole("button", { name: `Unlink page ${name}` }),
    );
  }

  async create(title: string) {
    await this.search(title);
    await this.tableView.user.click(
      screen.getByRole("option", { name: new RegExp(`^New ${title} in`) }),
    );
  }
}
