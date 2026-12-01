import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";

const triggerName = /^No (date|place) \(/;

export class MissingValueRowsObject {
  constructor(private readonly user: UserEvent) {}

  trigger() {
    return screen.getByRole("button", { name: triggerName });
  }
  queryTrigger() {
    return screen.queryByRole("button", { name: triggerName });
  }
  async open() {
    await this.user.click(this.trigger());
    return screen.findByRole("searchbox", { name: "Search pages" });
  }
  rowNames() {
    return screen.getAllByRole("menuitem").map((item) => item.textContent);
  }
  async select(name: string) {
    await this.user.click(screen.getByRole("menuitem", { name }));
  }
}
