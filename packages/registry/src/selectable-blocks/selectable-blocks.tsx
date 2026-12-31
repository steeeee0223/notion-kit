"use client";

import { useState } from "react";

import { Icon } from "@notion-kit/icons";
import { Button } from "@notion-kit/ui/primitives";
import {
  Selectable,
  useSelectableDrag,
  type SelectableDropEvent,
} from "@notion-kit/ui/selectable";

interface Block {
  id: string;
  parent: string;
  title: string;
  layout?: "row" | "column";
}
function initialBlocks(multiColumn: boolean): Block[] {
  const first = multiColumn ? "now" : "root";
  const second = multiColumn ? "later" : "root";
  const layout: Block[] = multiColumn
    ? [
        { id: "weeks", parent: "root", layout: "row", title: "" },
        { id: "now", parent: "weeks", layout: "column", title: "This week" },
        { id: "later", parent: "weeks", layout: "column", title: "Next week" },
      ]
    : [];
  return [
    ...layout,
    { id: "research", title: "Research", parent: first },
    { id: "interviews", title: "Customer interviews", parent: "research" },
    { id: "feedback", title: "Survey results", parent: "research" },
    { id: "prototype", title: "Build prototype", parent: first },
    { id: "review", title: "Design review", parent: first },
    { id: "launch", title: "Launch checklist", parent: second },
    { id: "website", title: "Update website", parent: "launch" },
    { id: "copy", title: "Write release notes", parent: "website" },
    { id: "demo", title: "Record demo", parent: second },
    { id: "metrics", title: "Track adoption", parent: second },
  ];
}

function ancestors(blocks: Block[], id: string) {
  const parents: string[] = [];
  let parent = blocks.find((b) => b.id === id)?.parent;
  while (parent) {
    parents.push(parent);
    parent = blocks.find((b) => b.id === parent)?.parent;
  }
  return parents;
}

// Collapse from the innermost row out, including rows inside a nested list.
function compact(blocks: Block[]) {
  const rows = blocks
    .filter((b) => b.layout === "row")
    .sort(
      (a, b) => ancestors(blocks, b.id).length - ancestors(blocks, a.id).length,
    );
  for (const row of rows) {
    const columns = blocks.filter((b) => b.parent === row.id);
    const live = columns.filter((c) => blocks.some((b) => b.parent === c.id));
    if (live.length > 1) {
      blocks = blocks.filter((b) => b.parent !== row.id || live.includes(b));
      continue;
    }
    const children = blocks.filter((b) => b.parent === live[0]?.id);
    blocks = blocks.filter((b) => b.parent !== row.id && !children.includes(b));
    blocks.splice(
      blocks.indexOf(row),
      1,
      ...children.map((b) => ({ ...b, parent: row.parent })),
    );
  }
  return blocks;
}

function move(
  blocks: Block[],
  { sources, target, direction }: SelectableDropEvent,
  key: string,
) {
  const selected = new Set(sources.map((s) => s.id));
  const roots = sources.filter(
    (s) => !ancestors(blocks, s.id).some((id) => selected.has(id)),
  );
  const ids = new Set(roots.map((s) => s.id));
  const rest = blocks.filter((b) => !ids.has(b.id));
  const index = rest.findIndex((b) => b.id === target.id);
  const parent = direction === "onto" ? target.id : rest[index]?.parent;
  if (!parent) return blocks;
  const split = direction === "left" || direction === "right";
  const movedParent = split ? key : parent;
  // Only reparent the outermost sources. Their children keep the same parent IDs.
  const moved = roots.flatMap((source) => {
    const block = blocks.find((b) => b.id === source.id);
    return block ? [{ ...block, parent: movedParent }] : [];
  });
  if (split) {
    const anchor = rest[index];
    if (!anchor) return blocks;
    const column = rest.find(
      (b) =>
        b.id === parent &&
        b.layout === "column" &&
        !rest.some((other) => other !== anchor && other.parent === parent),
    );
    const sibling: Block = {
      id: key,
      parent: column?.parent ?? key + "-row",
      layout: "column",
      title: "",
    };
    if (column) {
      rest.splice(
        rest.indexOf(column) + Number(direction === "right"),
        0,
        sibling,
      );
    } else {
      const row: Block = { id: key + "-row", parent, layout: "row", title: "" };
      const original: Block = {
        id: key + "-original",
        parent: row.id,
        layout: "column",
        title: "",
      };
      rest.splice(
        index,
        1,
        row,
        ...(direction === "left" ? [sibling, original] : [original, sibling]),
        { ...anchor, parent: original.id },
      );
    }
    return compact([...rest, ...moved]);
  }
  rest.splice(
    direction === "onto" ? rest.length : index + Number(direction === "below"),
    0,
    ...moved,
  );
  return compact(rest);
}

function Grip({ title }: { title?: string }) {
  return (
    <Button
      variant="ghost:tertiary"
      size="icon-sm"
      className="mr-2 h-6 w-4.5 shrink-0"
      render={
        title ? (
          <Selectable.DragHandle aria-label={`Move ${title}`} />
        ) : (
          <span aria-hidden="true" />
        )
      }
    >
      <Icon.DragHandle className="size-3" />
    </Button>
  );
}

function Branch({
  blocks,
  parent,
  multiColumn,
}: {
  blocks: Block[];
  parent: string;
  multiColumn: boolean;
}) {
  // Columns and indented rows share one marquee in document mode.
  const rows = blocks
    .filter((b) => b.parent === parent)
    .map((block) =>
      block.layout === "row" ? (
        <div
          key={block.id}
          data-column-row=""
          className="flex w-full gap-5 py-1"
        >
          {blocks
            .filter((c) => c.parent === block.id)
            .map((column) => (
              <div
                key={column.id}
                data-column={column.id}
                className="min-w-44 flex-1 border-l pl-2 first:border-0 first:pl-0"
              >
                {column.title && (
                  <Selectable.DropTarget
                    id={column.id}
                    directions={["onto"]}
                    className="mb-2 rounded-md bg-bacTerTra px-3 py-2 font-semibold"
                  >
                    {column.title}
                  </Selectable.DropTarget>
                )}
                <Branch
                  blocks={blocks}
                  parent={column.id}
                  multiColumn={multiColumn}
                />
              </div>
            ))}
        </div>
      ) : (
        <div key={block.id}>
          <Selectable.Item
            id={block.id}
            data={block.title}
            className="rounded-md"
          >
            <Selectable.DropTarget
              accept={({ sources }) =>
                !sources.some((s) => ancestors(blocks, block.id).includes(s.id))
              }
              directions={
                multiColumn
                  ? ["above", "below", "onto", "left", "right"]
                  : ["above", "below", "onto"]
              }
              className="flex min-h-9 items-center rounded-md hover:bg-bacTerTra"
            >
              <Grip title={block.title} />
              <span className="py-1 pr-2">{block.title}</span>
            </Selectable.DropTarget>
          </Selectable.Item>
          <div className="ml-5 border-l pl-2">
            <Branch
              blocks={blocks}
              parent={block.id}
              multiColumn={multiColumn}
            />
          </div>
        </div>
      ),
    );
  return multiColumn ? rows : <Selectable.Group>{rows}</Selectable.Group>;
}
function Preview() {
  const drag = useSelectableDrag();
  if (!drag) return null;
  const visible = drag.sources.slice(0, 4);
  return (
    <div className="grid w-60 max-w-[75vw] gap-1 text-sm">
      {visible.map((source) => (
        <div
          key={source.id}
          className="flex min-w-0 items-center rounded-md bg-bluBacAccPri/15 px-2 py-1"
        >
          <Grip />
          <span className="truncate">{String(source.data)}</span>
        </div>
      ))}
      {drag.sources.length > visible.length && (
        <div className="px-2 py-1 text-xs text-texSec">
          +{drag.sources.length - visible.length} more
        </div>
      )}
    </div>
  );
}

export default function Blocks({
  multiColumn = true,
  showPreview = true,
}: {
  multiColumn?: boolean;
  showPreview?: boolean;
}) {
  return (
    <DocumentExample
      key={String(multiColumn)}
      multiColumn={multiColumn}
      showPreview={showPreview}
    />
  );
}
function DocumentExample({
  multiColumn,
  showPreview,
}: {
  multiColumn: boolean;
  showPreview: boolean;
}) {
  const [blocks, setBlocks] = useState(() => initialBlocks(multiColumn));
  const [selection, setSelection] = useState<ReadonlySet<string>>(
    new Set(["prototype", "review"]),
  );
  return (
    <section className="w-full max-w-3xl text-sm">
      <div className="flex items-center gap-3">
        <h2 className="grow text-xl font-semibold">Product launch</h2>
        <span className="text-texSec">{selection.size} selected</span>
        <Button
          size="sm"
          onClick={() => {
            setBlocks(initialBlocks(multiColumn));
            setSelection(new Set(["prototype", "review"]));
          }}
        >
          Reset
        </Button>
      </div>
      <p className="my-3 text-texSec">
        Drag from the margin to select, then pull a handle. Drop in the center
        to nest or above and below to reorder.
        {multiColumn && " Drop on the left or right edge to create a column."}
      </p>
      <Selectable.Root
        selection={selection}
        onSelectionChange={setSelection}
        onDrop={(event) => {
          const key = crypto.randomUUID();
          setBlocks((current) => move(current, event, key));
        }}
      >
        <Selectable.ScrollArea className="max-h-110">
          <Selectable.Container id="document" className="w-max min-w-full p-4">
            <Selectable.Marquee />
            <Selectable.DropTarget
              id="root"
              directions={["onto"]}
              className="mb-2 py-1 text-xs font-medium text-texSec"
            >
              Project outline
            </Selectable.DropTarget>
            <Branch blocks={blocks} parent="root" multiColumn={multiColumn} />
          </Selectable.Container>
        </Selectable.ScrollArea>
        {showPreview && (
          <Selectable.DragOverlay>
            <Preview />
          </Selectable.DragOverlay>
        )}
        <Selectable.DropIndicator />
      </Selectable.Root>
    </section>
  );
}
