import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import type { Row } from "@notion-kit/table-hook";

import { TableViewWrapper } from "@/table-contexts";

import { selectConfig } from "./__tests__/utils";
import { SelectCellEditor } from "./select-cell";

const row: Row = {
  id: "row",
  createdAt: 0,
  lastEditedAt: 0,
  properties: {},
};

it("SelectCellEditor_InvalidMultiSelectDraft_UsesAnEmptyOptionList", () => {
  render(
    <TableViewWrapper defaultData={[row]} defaultProperties={[]}>
      <SelectCellEditor
        multi
        propId="tags"
        config={selectConfig}
        data={null as unknown as string[]}
        onChange={vi.fn()}
      />
    </TableViewWrapper>,
  );

  expect(screen.getByRole("combobox")).toHaveValue("");
});

it("SelectCellEditor_EscapeWhileFiltering_ClosesWithoutChangingTags", async () => {
  const user = userEvent.setup();
  const onClose = vi.fn();
  const onChange = vi.fn();
  render(
    <TableViewWrapper defaultData={[row]} defaultProperties={[]}>
      <SelectCellEditor
        multi
        propId="tags"
        config={selectConfig}
        data={["Option A"]}
        onChange={onChange}
        onClose={onClose}
      />
    </TableViewWrapper>,
  );

  const input = screen.getByRole("combobox", { name: "Search options" });
  await user.type(input, "Option B");
  expect(input).toHaveValue("Option B");
  expect(screen.getByRole("button", { name: "Remove" })).toBeVisible();
  await user.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(onChange).not.toHaveBeenCalled();
});
