# @notion-kit/selectable

React 19 primitives for marquee selection and group drag and drop. Import the same components from `@notion-kit/ui/selectable` for Notion Kit's Tailwind styles.

```tsx
import { Selectable, type SelectableDropEvent } from "@notion-kit/selectable";

function List({
  ids,
  move,
}: {
  ids: string[];
  move: (event: SelectableDropEvent) => void;
}) {
  return (
    <Selectable.Root onDrop={move}>
      <Selectable.Container id="list">
        <Selectable.Marquee />
        {ids.map((id) => (
          <Selectable.Item
            key={id}
            id={id}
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
      </Selectable.Container>
      <Selectable.DragOverlay />
      <Selectable.DropIndicator />
    </Selectable.Root>
  );
}
```

- Share a Root across containers for cross-container moves. Use stable logical item IDs. A standalone DropTarget needs an ID and a Container. Nested targets inherit the nearest Item's ID and data unless overridden.
- A blank-area drag selects intersecting siblings. Use Container mode="contain" to require full enclosure. Shift-click selects a range. Cmd/Ctrl-click toggles. Shift-drag toggles relative to the initial selection. Group overrides the implicit parent group.
- Use selection and onSelectionChange for controlled selection, or defaultSelection for initial IDs. useSelectable exposes state, actions and meta to siblings. useSelectableItem exposes local selection state inside an Item.
- DragArea makes a surface draggable. Use DragHandle with an accessible name beside editable content. Ignore excludes interactive descendants. Space or Enter lifts a focused handle, arrows move it, Escape cancels. Touch activation requires a 500 ms hold.
- Supply directions from above, below, left, right and onto. The synchronous accept callback checks each candidate. The target's onDrop takes precedence over Root.onDrop. Apply the move or Alt-copy in the data owner. Sources follow DOM order, with selected descendants removed. Remove moving IDs before looking up the target index.
- useSelectableDrag and useSelectableDrop expose the group, active direction and alternate indentation hints. Render custom preview children inside DragOverlay. Headless indicators require styling, including line thickness. Item attributes include data-selected, data-selecting, data-dragging and data-drag-source.
- Give ScrollArea a finite size and overflow styles. Selection and drag use mounted DOM geometry. Offscreen unmounted items in virtual lists are outside this model.
