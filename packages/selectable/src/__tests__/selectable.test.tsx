import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { Selectable, useSelectable, useSelectableItem } from "..";

afterEach(cleanup);

function Toolbar() {
  const { state, actions } = useSelectable();
  return (
    <button onClick={actions.clear}>Clear {state.selectedIds.size}</button>
  );
}
function Label() {
  const { state, meta } = useSelectableItem();
  return (
    <span>
      {meta.id} {state.selected ? "selected" : "idle"}
    </span>
  );
}
it("keeps controlled selection owned by the caller and exposes it to siblings", () => {
  const change = vi.fn();
  const tree = (ids: string[]) => (
    <Selectable.Root selection={new Set(ids)} onSelectionChange={change}>
      <Toolbar />
      <Selectable.Container id="list">
        <Selectable.Item id="one">
          <Label />
        </Selectable.Item>
      </Selectable.Container>
    </Selectable.Root>
  );
  const { rerender } = render(tree([]));
  fireEvent.click(screen.getByText("one idle"));
  expect(change).toHaveBeenCalledWith(new Set(["one"]), { reason: "click" });
  expect(screen.getByText("one idle")).toBeTruthy();
  rerender(tree(["one"]));
  fireEvent.click(screen.getByText("Clear 1"));
  expect(change).toHaveBeenLastCalledWith(new Set(), { reason: "clear" });
  expect(screen.getByText("one selected")).toBeTruthy();
});
it("skips disabled items and respects controls, ignored regions, and ranges", () => {
  const change = vi.fn();
  render(
    <Selectable.Root onSelectionChange={change}>
      <Selectable.Container id="list">
        <Selectable.Item id="a">
          Alpha<Selectable.Ignore>Skip</Selectable.Ignore>
          <input aria-label="Name" />
        </Selectable.Item>
        <Selectable.Item id="b" disabled>
          Disabled
        </Selectable.Item>
        <Selectable.Item id="c">Charlie</Selectable.Item>
        <Selectable.Item id="d">Delta</Selectable.Item>
      </Selectable.Container>
    </Selectable.Root>,
  );
  fireEvent.click(screen.getByText("Skip"));
  fireEvent.click(screen.getByLabelText("Name"));
  fireEvent.click(screen.getByText("Disabled"));
  expect(change).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Alpha"));
  fireEvent.click(screen.getByText("Delta"), { shiftKey: true });
  expect(change).toHaveBeenLastCalledWith(new Set(["a", "c", "d"]), {
    reason: "range",
  });
  fireEvent.click(screen.getByText("Charlie"), { ctrlKey: true });
  expect(change).toHaveBeenLastCalledWith(new Set(["a", "d"]), {
    reason: "toggle",
  });
});
