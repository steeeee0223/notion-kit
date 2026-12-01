import { screen, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";

import { MenuSurfaceObject } from "./menu-surface";

export class ViewsMenuObject extends MenuSurfaceObject {
  static async open(user: UserEvent) {
    await user.click(
      screen.getByRole("button", { name: /^(More views|Add view)$/ }),
    );
    const menu = await MenuSurfaceObject.findByItem(user, "New view");
    return new ViewsMenuObject(user, menu.root);
  }

  /** Opens the menu of the active view tab. */
  static async openTabMenu(user: UserEvent, viewName: string) {
    await user.click(screen.getByRole("tab", { name: viewName }));
    return MenuSurfaceObject.findByItem(user, "Rename");
  }

  searchInput() {
    return within(this.root).getByRole("searchbox", { name: "Search views" });
  }

  async search(query: string) {
    await this.user.type(this.searchInput(), query);
  }

  async editView(name: string) {
    await this.user.click(this.button(`Edit ${name}`));
    return MenuSurfaceObject.findByHeading(this.user, "View settings");
  }
}
