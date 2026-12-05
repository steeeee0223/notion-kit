# Table-view plugin responsibilities

The canonical data-plugin contract and built-in data semantics live in
[`@notion-kit/table-hook/plugins`](../../table-hook/docs/plugins.md). This page
documents the React UI boundary.

## Paired registration

`TableView` accepts one registry pair:

```tsx
const plugins = {
  data: [customDataPlugin],
  ui: [customUiPlugin],
};

<TableView plugins={plugins} />;
```

Every UI adapter must have the same `id` as a data plugin. Registry creation
rejects duplicate IDs, missing adapters, and adapters without data plugins.
There is no array or combined-plugin compatibility path.

## What a UI adapter provides

`TableUiPlugin` owns all React values and display metadata:

- required `renderCell`, which returns the complete cell UI for its surface;
- optional `renderBulkEditor`, whose presence enables bulk editing;
- optional `renderConfigMenu` for property configuration;
- required `renderGroupingValue` for group labels;
- menu labels, descriptions, icons, and default widths.

Cell adapters receive only a TanStack cell instance. Its feature APIs provide
column information, the data plugin, cell data, a text value, and `update()`.
Bulk and configuration adapters receive only a TanStack column instance. It
provides property metadata/configuration, selected row IDs, cell access,
`updateCells()`, and `updateConfig()`. They choose their trigger, popover,
empty state, copy affordance, and layout classes.

## UI ownership by source area

| Area                           | Responsibility                                                               |
| ------------------------------ | ---------------------------------------------------------------------------- |
| `src/common/cell.tsx`          | Resolves the paired adapter and invokes its direct cell renderer.            |
| `src/common/cell-renderer.tsx` | Reusable trigger, popover, compact-frame, copy, and empty-state composition. |
| `src/plugins/<type>/`          | Built-in UI adapters, editors, configuration menus, and grouping labels.     |
| `src/common/bulk-edit/`        | Invokes optional adapter bulk renderers.                                     |
| `src/menus/`                   | Reads data capabilities and UI metadata without built-in type branches.      |

Title and checkbox are ordinary adapters: title owns its table/list/timeline
composition and checkbox owns direct cell and bulk interaction. Grouped table
and board layouts resolve the grouping column's adapter by its data-plugin ID.

## Extension rule

Keep semantics in a `CellPlugin` from `@notion-kit/table-hook/plugins`, and
place rendering in a matching `TableUiPlugin` from `@notion-kit/table-view`.
Do not put React nodes, presentation choices, icons, or renderer callbacks on a
data plugin. Generic menus discover sorting, grouping, filtering, and counting
from the data plugin; they discover display metadata from the UI adapter.

## Application-provided property data

The built-in people and place editors read application data through
`TableView`'s optional `propertySources` prop. For example, pass
`propertySources={{ people, currentActor, searchLocations }}` to
populate the pickers. The place editor also accepts a manual name and address
or coordinates from the browser's location permission.

The `person({ accounts })` UI factory supplies the accounts available in the
Person picker. Without an account list, it uses `propertySources.people`.
The `photonPlaceSources` adapter can be passed to `propertySources` to enable
live place suggestions and reverse lookup through Photon.

Add an ID column from New property or Change type. The ID adapter edits the
prefix in the property menu. An archived ID can be restored from Deleted
properties and still counts toward the one-column limit. See the
[table-hook property contracts](../../table-hook/docs/plugins.md#id-people-and-places)
for the sequence allocator and directory options.

The relation editor can link rows in the current table and in
`propertySources.databases`. For data sources, row creation, and two-way
links, see the [Relation contract](../../table-hook/docs/plugins.md#relation).

## Related audits

See the [table-view testing audit](./testing/README.md) for component and
interaction contracts that protect this boundary.
