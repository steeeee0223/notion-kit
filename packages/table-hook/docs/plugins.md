# Plugins

This is the durable capability reference for the headless plugin layer. The
package responsibility boundary is summarized in [`README.md`](./README.md);
the executable contract audit is indexed in
[`testing/README.md`](./testing/README.md).

## Ownership

Plugin factories in `@notion-kit/table-hook/plugins` own data semantics and
capability descriptors. `@notion-kit/table-view` supplies matching UI adapters
with icons and React renderers. If a change affects conversion,
empty-value classification, comparison, grouping, counting, sorting, method
resolution, or persisted method IDs, update this document and the relevant
[headless audit page](./testing/README.md).

### Calculating, sorting and grouping

#### Used-in

- Calculating: the options in `calc-menu`
- Sorting: the sorting options in `sort-menu`, `prop-menu`
- Grouping: the options in `edit-group-menu`

#### Definitions

- Default `Calculate/Count`
  - Count all
  - Count values
  - Count unique values
  - Count empty
  - Count not empty
- Default `Calculate/Percent`
  - Percent empty
  - Percent not empty

![plugins-1](plugins-1.png)
![plugins-2](plugins-2.png)

## Implementation direction

### Goal

The built-in `@notion-kit/table-hook/plugins` factories completely support the function matrix above. Plugin capabilities are the source of truth: generic table-view menus discover registered functions from the current column plugin instead of maintaining property-type switches.

This branch includes the complete path for each matrix option:

1. register the function on the plugin;
2. expose it in the relevant menu;
3. persist the selected stable method ID;
4. resolve and execute the selected function;
5. fall back safely for old resources and legacy plugins.

### Architecture

`@notion-kit/table-hook/plugins` defines plugin contracts, built-in data semantics, and these capabilities:

- `sorting.methods` and `sorting.defaultMethod`
- `grouping.methods` and `grouping.defaultMethod`
- `counting`, grouped for menu presentation
- required `isEmpty`, which owns the plugin's empty-data semantics

It also provides resolver fallbacks:

- sorting falls back from the registered default/first method to legacy `compare`;
- grouping falls back from the registered default/first method to legacy `toGroupValue` or `toValue`;
- counting resolves a method ID from the plugin's registered groups.

`@notion-kit/table-view` owns React rendering and pairs it with these pure data
plugins at its public boundary. A custom property therefore has one data
plugin and one UI adapter with the same ID:

```tsx
import {
  title as createTitle,
  type CellPlugin,
} from "@notion-kit/table-hook/plugins";
import type { TableUiPlugin } from "@notion-kit/table-view";

const customTitle: CellPlugin = createTitle();
const customTitleUi: TableUiPlugin<typeof customTitle> = {
  id: customTitle.id,
  meta: { name: "Title", desc: "", icon: <CustomTitleIcon /> },
  default: { name: "Name", icon: <CustomTitleIcon /> },
  renderCell: ({ cell }) => <CustomTitleValue cell={cell} />,
  renderBulkEditor: ({ column }) => <CustomTitleEditor column={column} />,
  renderGroupingValue: () => null,
};
```

The data plugin and UI adapter are registered as one pair; their IDs must
match. Custom data plugins may implement the `CellPlugin` contract directly,
but must still be paired with a `TableUiPlugin`.

`isEmpty` is the single semantic boundary for empty UI states, empty filters
and counts, and empty sorting/grouping handling. Missing cells are normalized
to `plugin.default.data` before this callback runs. `toTextValue` converts data
for copy and other text consumers; it is not an empty-value fallback.

### UI adapters

The headless package has no React renderer, icon, editor, or bulk-edit
contract. `TableUiPlugin` lives in `@notion-kit/table-view` and owns
`renderCell`, optional `renderBulkEditor`, `renderConfigMenu`, and
`renderGroupingValue`. Cell adapters receive only a TanStack cell instance;
bulk and configuration adapters receive only a TanStack column instance. Cell
and column feature APIs expose data/configuration, text values, selected rows,
and mutation methods without prop drilling. A bulk adapter's presence alone
makes a property bulk-editable.

Bulk edits start from `plugin.default.data`. A functional updater is resolved
once against that draft and committed as one atomic update across selected rows.

### Capability policy

- Stable method IDs, never function references or display labels, are persisted.
- A missing or unknown method ID falls back to the plugin default, then the first registered method, then the existing legacy field where applicable.
- Existing `compare`, `toValue`, and `toGroupValue` support remains during this migration.
- Unsupported options are omitted from menus rather than rendered as disabled placeholders.
- Table-hook owns data semantics and registrations; table-view owns all React
  components, icons, and renderer composition.
- Generic menu components must not branch on built-in plugin IDs when a capability descriptor can provide the option.

Table-hook also owns cross-plugin method configuration. `useTableView` exposes `weekStartsOn`, using `0` for Sunday through `6` for Saturday and defaulting to `1` (Monday). This is runtime table configuration, not duplicated in each date column and not stored as a plugin method ID. Grouping method context must expose it to date plugins.

### Calculating

`calc-menu` renders the selected plugin's registered counting groups and functions. Existing count results remain strings.

- Title, text, email, URL, phone, select, multi-select, number, date, created time, and last edited time keep the existing default Count and Percent policy.
- Checkbox keeps Count all/checked/unchecked and Percent checked/unchecked.
- Number adds Sum, Average, Median, Min, Max, and Range.
- Date plugins add Earliest date, Latest date, and Date range.

Number calculation results reuse the column's `NumberConfig.format` and `NumberConfig.round`. Currency and percent units remain visible. Formatting should be extracted from the current number cell into a shared pure utility so cells, calculations, and numeric group labels cannot drift.

Date range calculation uses the earliest valid start and the latest valid end, falling back to that value's start when no end exists. Date-only values display a timezone-aware calendar-day duration. Values containing time display an elapsed day/hour/minute duration with at most two non-zero units. Empty input returns an empty result. The formatter is a shared pure utility; calculation functions do not return React nodes.

### Row sorting and group sorting

Each plugin registers its row sorting method and labels. Select and multi-select use the first selected option. Existing empty ordering is preserved: empty number, select, and date values sort last in ascending order.

`Group/Sort` reuses the grouped plugin's registered sorting methods instead of introducing another family of plugin functions. `edit-group-menu` offers:

- Manual, backed by the existing `groupOrder` drag-and-drop behavior;
- the plugin's sorting methods, applied to group values.

Because the current sorting function accepts rows, the implementation may extend the method descriptor with a value comparator or another reusable primitive. Row sorting and group sorting must still share one registered semantic definition rather than duplicate comparator logic.

### Grouping keys

Grouping method selection is persisted independently from group sorting.

- Text-like `Exact` groups by the complete value.
- Text-like `Alphabetical` groups by the case-insensitive first displayed character. Empty values keep the existing `(Empty)` group; digits and symbols use their own first character.
- Number initially supports fixed interval choices only: every 1, 10, 100, or 1000. Buckets are half-open `[start, end)`, so an exact boundary starts the next bucket. Negative values use floor-based buckets. Labels reuse number formatting.
- Date Day/Week/Month/Year and Relative grouping use `DateConfig.tz`. Week boundaries use table-hook's `weekStartsOn` configuration. Date ranges use their start date.
- Relative date buckets are non-overlapping: Today, Yesterday, Tomorrow, This week, Last week, Next week, Earlier, and Later. Single-day buckets take precedence over week buckets.
- Select and multi-select preserve their existing first-option grouping behavior.

### State and compatibility

The implementation should add the smallest backward-compatible resource/state fields needed for:

- row sorting method ID;
- grouping method ID;
- group sorting mode/method ID;
- calculation method ID (already represented by column counting state).

Old resources without these fields must resolve to the same effective defaults they use today. Controlled state and resource callbacks must round-trip new method IDs. Unknown IDs must not crash rendering or execution.

### Verification policy

- Test every built-in plugin's registered method IDs and groups.
- Test the paired data/UI registry contract: every data plugin has one UI
  adapter, a direct cell renderer, and optional bulk rendering.
- Test bulk eligibility from the UI adapter's optional bulk renderer, including
  default-data functional updates and one atomic selected-row commit.
- Test custom plugin discovery through calculation, sorting, and grouping menus without editing generic menu code.
- Test numeric calculations with empty, negative, decimal, and invalid values and verify configured units/rounding.
- Test numeric interval grouping for 1, 10, 100, and 1000, including exact and negative boundaries.
- Test date grouping around timezone midnight, configured Sunday and Monday week boundaries, month/year boundaries, and range start dates.
- Test date duration formatting for date-only, date-time, range-end fallback, and empty inputs.
- Test selected/default/first/legacy/unknown resolver fallbacks and old resource compatibility.
- Run focused tests, typecheck, lint, and builds for both `@notion-kit/table-hook` and `@notion-kit/table-view`.

Custom arbitrary numeric ranges, dependency additions, and removal of legacy
method fields are outside the scope of the method registry.

## ID, people, places, and related rows

`useTableView` and `TableView` accept `propertySources` for data owned by the
application. Pass updated directory and database snapshots when source data
changes. Cells, sorting, grouping, filters, and footer calculations read the
same resolved row values.

| Property                       | Stored data                                                 | Application input                                                         |
| ------------------------------ | ----------------------------------------------------------- | ------------------------------------------------------------------------- |
| `id`                           | Immutable `Row.sequence` and a column `prefix`              | A persisted database-wide `allocateRowNumber` for shared or restored data |
| `person`                       | An array of references with stable IDs                      | `people` supplies labels and avatars                                      |
| `created-by`, `last-edited-by` | Optional row metadata                                       | `currentActor` supplies attribution for table edits                       |
| `location`                     | Place name, address, and optional coordinates               | `searchLocations` and `reverseGeocode` supply place lookup                |
| `relation`                     | An array of related row references                          | `databases` supplies available rows, properties, and their optional URLs  |
| `rollup`                       | Relation, source property, and calculation in column config | The related database snapshot supplies the values                         |

Tables with the ID plugin can add one ID property or change an existing property
to ID. An archived ID still counts toward the limit and can be restored.
Permanently deleting the ID property or changing it to another type frees the
slot. Supply `databaseName` to suggest the prefix when adding or converting to ID.

Supply `databaseId` and `databaseName` to give a table a stable identity across
views. Rows carry their sequence independently of column visibility. Local tables
number older rows in creation order and keep a high-water mark for the
lifetime of the table. Save and hydrate `Row.sequence`.
For shared data, reserve numbers by row ID, return the same number on retries,
and retain the allocator's high-water mark after deletions. Hydrate shared rows
with their reserved sequences so IDs appear immediately. A row without a
sequence stays blank until a data change reserves its number.

Person columns can limit new assignments to one person and default to the row's
creator. The creator default applies when a new row has no explicit assignment.
Person columns also store a notification preference for the host to use when
delivering notifications.

The `person`, `createdBy`, and `lastEditedBy` data plugin factories accept
`{ accounts }` to supply filter choices. If omitted, choices come from
`propertySources.people`. Use `propertySources.currentActor` for row attribution
and `propertySources.people` to resolve the latest labels and avatars.

Self-relations can update both fields in the table's data resource. For two-way
relations across databases, `createReciprocalRelation` returns the target field
ID, and `onRelationChanges` receives accepted link changes. The host can use
`applyRelationChanges` to update the target row resource and then supply its
updated snapshot. For cross-database creation, renaming, and removal, wire
`createRelatedRow`, `renameReciprocalRelation`, and `removeReciprocalRelation`
to the respective target resources. A one-page relation keeps the first link
when a row is created with several initial links. In the editor, remove extra
links before choosing a one-page limit.

Rollups derive their result from relation references on each data refresh. The
calculation picker lists the operations allowed by the target property type.
Only numeric results can sort. List results use `Any`, `Every`, or `None` with an
operator from the target property. The filter rule stores the inner operator ID
and its JSON operand in `value`.
