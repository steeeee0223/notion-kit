"use client";

import { useState } from "react";

import {
  Selectable,
  useSelectableDrag,
  useSelectableDrop,
  type SelectableDropEvent,
} from "@notion-kit/ui/selectable";

function Status() {
  const drag = useSelectableDrag();
  const drop = useSelectableDrop();
  return (
    <>
      <output aria-label="Dragging">
        {drag?.sources.map((s) => s.id).join(",")}
      </output>
      <output aria-label="Target">
        {drop &&
          [
            drop.target.id,
            drop.direction,
            ...drop.hints.map((h) => h.target.id),
          ].join(" ")}
      </output>
    </>
  );
}
export default function SelectablePage() {
  const [order, setOrder] = useState(["A", "B", "C", "D"]);
  const [result, setResult] = useState("");
  function submit({ sources, target, direction }: SelectableDropEvent) {
    const moving = sources.map((s) => s.id);
    setResult(
      [moving.join(","), target.containerId, target.id, direction].join(" "),
    );
    const rest = order.filter((id) => !moving.includes(id));
    const index = rest.indexOf(target.id);
    if (index >= 0) {
      rest.splice(index + Number(direction === "below"), 0, ...moving);
      setOrder(rest);
    }
  }
  return (
    <Selectable.Root onDrop={submit}>
      <div className="grid grid-cols-2 gap-16 p-10">
        <Selectable.Container id="list" className="space-y-3 bg-gray-100 p-6">
          {order.map((id) => (
            <Selectable.Item
              key={id}
              id={id}
              className="h-12 border p-2"
              render={
                <Selectable.DropTarget
                  directions={["above", "below"]}
                  render={<Selectable.DragArea />}
                />
              }
            >
              {id}
            </Selectable.Item>
          ))}
          <Selectable.Marquee />
        </Selectable.Container>
        <Selectable.Container id="board" className="space-y-6">
          <Selectable.DropTarget
            id="panel"
            directions={["above", "below", "left", "right", "onto"]}
            className="h-36 w-96 border"
          >
            Panel
          </Selectable.DropTarget>
          <Selectable.DropTarget id="outer" directions={["below"]}>
            <Selectable.DropTarget
              id="inner"
              directions={["below"]}
              className="ml-20 h-16 border"
            >
              Nested
            </Selectable.DropTarget>
          </Selectable.DropTarget>
          <Selectable.ScrollArea axis="vertical" className="h-48">
            {Array.from({ length: 18 }, (_, i) => (
              <Selectable.DropTarget
                key={i}
                id={"row-" + i}
                directions={["above", "below"]}
                className="h-12 border"
              >
                Row {i}
              </Selectable.DropTarget>
            ))}
          </Selectable.ScrollArea>
        </Selectable.Container>
        <div className="flex flex-col">
          <Selectable.Container id="tree">
            <Selectable.Item id="folder">
              Folder
              <Selectable.DragHandle aria-label="Move folder">
                Move
              </Selectable.DragHandle>
              <Selectable.Item id="child">Child</Selectable.Item>
            </Selectable.Item>
            <Selectable.DropTarget
              id="archive"
              directions={["onto"]}
              accept={({ sources }) => sources.every((s) => s.id === "folder")}
              onDrop={({ operation }) => setResult("archive " + operation)}
              className="h-12 border"
            >
              Archive
            </Selectable.DropTarget>
          </Selectable.Container>
          <Status />
          <output aria-label="Committed">{result}</output>
        </div>
      </div>
      <Selectable.DragOverlay />
      <Selectable.DropIndicator />
    </Selectable.Root>
  );
}
