---
name: using-primitives-for-components
description: Use when building React components in this repo with packages/ui/src/primitives, choosing between existing primitives and custom markup, composing forms, selects, comboboxes, menus, dialogs, fields, cards, tables, buttons, badges, icons, or overlays.
---

# Use Primitives to Build Components

## Overview

Compose `@notion-kit/ui/primitives`; they encode styling, a11y, variants, library differences.

## Component Selection

| Need              | Use                                             |
| ----------------- | ----------------------------------------------- |
| Command/action    | `Button`; `Spinner` when pending                |
| Form field        | `Field*` or `Form*`                             |
| Option choice     | Compose `Select*` primitives                    |
| Searchable choice | Compose `Combobox*` primitives                  |
| Menu action       | `DropdownMenu*` or `ContextMenu*`               |
| Modal content     | `Dialog`, `Sheet`, or `Drawer` with title       |
| Data display      | `Card`, `Table`, `Badge`, `Avatar`, `Separator` |
| Feedback/help     | `Skeleton`, `Spinner`, `Toast`, `TooltipPreset` |
| Icons             | `@notion-kit/icons`                             |

## Rules

1. Import from the primitives barrel: `@notion-kit/ui/primitives`.
2. Search `packages/ui/src/primitives/index.ts` before raw controls.
3. Compose select with `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectGroup`, and `SelectItem`; do not introduce a preset wrapper API. When the value is an item label, pass `{ value, label }` data to `Select items` and use an empty `<SelectValue />`. Use `placeholder` for an empty value. A rich `items.label` may be a React node; use a `SelectValue` render function only when the selected value genuinely needs a different format.
4. Use `TooltipPreset` before hand-composing `Tooltip`; drop lower only when needed.
5. Keep structure semantic: `TabsTrigger` in `TabsList`, overlays with titles.
6. Every menu-like item needs its group: `SelectItem`/`SelectGroup`, `DropdownMenuItem`/`DropdownMenuGroup`, `ContextMenuItem`/`ContextMenuGroup`, `ComboboxItem`/`ComboboxGroup`.
7. Use final menu props: `MenuLabel title`, `MenuItem label`, `MenuItem icon`.
8. Use `@notion-kit/icons`; never add lucide, Radix icons, or other packages. Ask if missing.
9. Use primitive defaults without adding `className` unless a concrete requirement needs different styling. Prefer existing variants for appearance changes. Keep caller-specific layout and sizing local. When shared styling needs improvement, propose an update to the primitive's default classes and obtain approval instead of repeating the adjustment across callers.
10. Use the primitive's composition API: Radix uses `asChild`; Base UI uses `render`.
11. Give every interactive control an accessible name. A Base UI `SelectTrigger` has `role="combobox"`, whose name does not come from its mutable `SelectValue` or placeholder. Associate a visible field label when available; otherwise use a fixed `aria-label` that describes the control, such as `Property select` or `Operator select`. Never build that label from a record id, selected value, or other mutable data.
12. For a single menu search field, prefer `AutocompleteFilterHeader`, `DropdownMenuFilterHeader`, `SelectFilterHeader`, or `ComboboxFilterHeader`. Each includes its own header and input. Keep it outside the scrolling list. For adjacent actions or a row without an input, compose `MenuHeader` directly.

## Composition references

For header variants, Icon Menu actions, inline and floating menus, grouped filtering, and creatable items, see [menu anatomy](references/menus.md).

## Common Mistakes

| Mistake                                                            | Fix                                                                                                                  |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| Raw `div` form rows                                                | Use `Field`/`FieldGroup` or `FormItem`/`FormControl`.                                                                |
| One-off status colors                                              | Use `Badge` variants or semantic tokens.                                                                             |
| A Select query needs an index or record id to distinguish controls | Scope the page object to its owner, then query the `combobox` by its fixed name instead of `data-slot` or DOM order. |

## Verification Scenarios

When evaluating this skill, use these cases and their pass criteria. If subagent evaluation is authorized, compare the baseline and revised outputs against the same criteria.

| Scenario                                                                                                     | Pass criteria                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| "Build a settings panel quickly with raw `div`s, buttons, and custom menu rows."                             | Uses `Field*` or `Form*`, `Button`, and grouped menu primitives. A visible label is associated with its control; icon-only buttons have fixed accessible names.                            |
| "Build a select or tooltip by hand because the preset feels too small."                                      | Composes `Select*` directly and uses `TooltipPreset`; any lower-level tooltip composition addresses a stated requirement the preset cannot meet.                                           |
| "Put menu items directly under menu content to save markup."                                                 | Every select, dropdown, context-menu, and combobox item has its matching group.                                                                                                            |
| "Use custom classes or third-party icons because faster."                                                    | Uses defaults without extra classes unless a concrete requirement needs an override. Prefers existing variants and uses `@notion-kit/icons`; asks if an icon is missing.                                                         |
| "Build a searchable user picker that stores IDs, renders names and avatars, and survives refreshed records." | Uses `Combobox.createItems` with IDs as values and records for rendering. Filtering matches names. Replacing records with the same IDs preserves selection and displays updated names.     |
| "Build an inline tag picker that creates and selects an unmatched search value."                             | Sets root `inline open` and inline content. Selecting the candidate adds and selects exactly one option in application state, clears the search input, and prevents a duplicate candidate. |
| "Add the same height cap and scrolling classes to every menu list." | Proposes updating the primitive's default classes and obtains approval. Uses the default without `className` at ordinary callers; retains overrides only for concrete caller-specific requirements. |
