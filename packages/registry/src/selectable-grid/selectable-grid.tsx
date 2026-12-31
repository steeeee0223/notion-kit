"use client";

import { useState } from "react";

import { Button } from "@notion-kit/ui/primitives";
import { Selectable } from "@notion-kit/ui/selectable";

const items = Array.from({ length: 16 }, (_, i) =>
  String(i + 1).padStart(2, "0"),
);

export default function Grid({
  contain = false,
  showMarquee = true,
}: {
  contain?: boolean;
  showMarquee?: boolean;
}) {
  const [selection, setSelection] = useState<ReadonlySet<string>>(new Set());
  return (
    <section className="w-full max-w-xl text-sm">
      <div className="flex items-center justify-between">
        <strong>
          {selection.size} of {items.length} selected
        </strong>
        <Button size="sm" onClick={() => setSelection(new Set())}>
          Clear
        </Button>
      </div>
      <p className="mt-2 text-texSec">
        Drag from a gap to {contain ? "fully enclose" : "touch"} tiles.
        Shift-click to select a range.
      </p>
      <Selectable.Root selection={selection} onSelectionChange={setSelection}>
        <Selectable.Container
          id="grid"
          mode={contain ? "contain" : "intersect"}
          className="mt-3 grid grid-cols-4 gap-3 rounded-xl border p-5"
        >
          <Selectable.Marquee className={showMarquee ? undefined : "hidden"} />
          {items.map((id) => (
            <Selectable.Item
              key={id}
              id={id}
              className="grid h-12 place-items-center rounded-md bg-bacTerTra font-medium tabular-nums"
            >
              {id}
            </Selectable.Item>
          ))}
        </Selectable.Container>
      </Selectable.Root>
    </section>
  );
}
