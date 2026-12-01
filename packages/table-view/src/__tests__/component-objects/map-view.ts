import { fireEvent, screen, within } from "@testing-library/react";

export class MapViewObject {
  root() {
    return screen.getByRole("region", { name: "Map" });
  }
  async findReady() {
    return screen.findByRole("region", { name: "Map" });
  }
  pinNames() {
    return [...this.root().querySelectorAll('[data-slot="map-marker"]')].map(
      (marker) => within(marker as HTMLElement).getByRole("button").ariaLabel,
    );
  }
  openPin(name: string) {
    fireEvent.click(within(this.root()).getByRole("button", { name }));
  }
  queryAddPin() {
    return within(this.root()).queryByRole("button", { name: "Add pin" });
  }
  addPin() {
    fireEvent.click(
      within(this.root()).getByRole("button", { name: "Add pin" }),
    );
  }
}
