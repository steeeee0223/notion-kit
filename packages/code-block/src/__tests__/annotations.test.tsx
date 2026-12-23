import {
  act,
  fireEvent,
  render,
  renderHook,
  waitFor,
} from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { lineVariants, markLines, moveAnnotations } from "../annotations";
import { CodeBlock } from "../code-block";
import { CodeBlockContent } from "../code-block-content";
import { useCodeBlock } from "../code-block-provider";

it("overwrites ranges and clears just the selected lines", () => {
  const annotations = markLines(
    "1\n2\n3\n4\n5\n6\n7",
    { highlighted: [[1, 5]], added: [6, 7] },
    3,
    6,
    "removed",
  );
  expect(annotations).toEqual({
    highlighted: [[1, 2]],
    removed: [[3, 6]],
    added: [7],
  });
  expect(markLines("a\nb", { added: [[1, 2]] }, 1, 1)).toEqual({ added: [2] });
  expect(
    lineVariants({ removed: [1], added: [1, 2, 4], highlighted: [1, 2, 3] }, 3),
  ).toEqual(
    new Map([
      [1, "removed"],
      [2, "added"],
      [3, "highlighted"],
    ]),
  );
});
it("tracks inserted, edited, deleted and repeated lines", () => {
  const annotations = { added: [2] };
  expect(moveAnnotations("a\nb", "\na\nb", annotations)).toEqual({
    added: [3],
  });
  expect(moveAnnotations("a\nb", "a\nbc", annotations)).toEqual(annotations);
  expect(moveAnnotations("a\nb", "a", annotations)).toBeUndefined();
  expect(moveAnnotations("a\na\na", "a\na", annotations, 2)).toBeUndefined();
});
it("marks a selection ending at the start of the next line without numbers", async () => {
  const onChange = vi.fn();
  const value = { code: "one\ntwo\nthree", lang: "text" };
  const view = render(
    <CodeBlock annotatable value={value} onChange={onChange}>
      <CodeBlockContent />
    </CodeBlock>,
  );
  const editor = view.getByRole("textbox") as HTMLTextAreaElement;
  editor.focus();
  editor.setSelectionRange(0, 8);
  fireEvent.select(editor);
  const popup = await view.findByRole("dialog", { name: "Line annotations" });
  expect(editor).toHaveFocus();
  expect(view.container).not.toContainElement(popup);
  fireEvent.click(view.getByRole("button", { name: "Added" }));
  expect(view.queryByRole("dialog")).toBeNull();
  expect(onChange).toHaveBeenCalledWith(
    expect.objectContaining({
      code: value.code,
      annotations: { added: [[1, 2]] },
    }),
  );
  await waitFor(() =>
    expect(
      view.container.querySelectorAll('[data-variant="added"]'),
    ).toHaveLength(2),
  );
  view.rerender(
    <CodeBlock
      readonly
      value={{ ...value, lineNumbers: true, annotations: { removed: [2] } }}
    >
      <CodeBlockContent />
    </CodeBlock>,
  );
  await waitFor(() =>
    expect(
      view.container.querySelector('[data-variant="removed"]'),
    ).toHaveAttribute("data-label", "2 −"),
  );
  expect(view.queryByRole("textbox")).toBeNull();
});
it("prevents formatting until annotations are cleared", async () => {
  const { result } = renderHook(useCodeBlock, {
    wrapper: ({ children }) => (
      <CodeBlock
        defaultValue={{
          lang: "javascript",
          code: "let a=1",
          annotations: { added: [1] },
        }}
      >
        {children}
      </CodeBlock>
    ),
  });
  await act(() => result.current.store.formatCode());
  expect(result.current.state.code).toBe("let a=1");
  act(() => result.current.store.annotate(1, 1));
  await act(() => result.current.store.formatCode());
  expect(result.current.state.code).toContain("let a = 1");
});

it("keeps the original annotation when an identical line is pasted before or after it", () => {
  const annotations = { added: [1] };
  expect(moveAnnotations("a\nb", "a\na\nb", annotations, 2)).toEqual({
    added: [2],
  });
  expect(moveAnnotations("a\nb", "a\na\nb", annotations, 4)).toEqual({
    added: [1],
  });
});
