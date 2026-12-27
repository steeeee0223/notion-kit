# Component page templates

For menu pages, start with the [shared menu patterns](../../using-primitives-for-components/references/menus.md) and the [Select page](../../../../apps/docs/content/docs/components/select.mdx). Pair the example with its registry source. Document which control owns the query and which owns the selected value.

Keep generic props in TypeTable, including overrides introduced by notion-kit. Check the installed declarations and wrapper defaults for single and multiple selection. Distinguish readonly inputs from callback outputs.

## Write the MDX page

`RegistryStory`, `Installation`, and `TypeTable` are available through the shared MDX components. They need no per-page imports. Use fenced code blocks for usage snippets.

````mdx
---
title: Button
description: Triggers an action with mouse, touch, or keyboard input.
---

<RegistryStory name="button-default" />

```tsx
import { Button } from "@notion-kit/ui/primitives";

<Button size="md">Button</Button>;
```

## Installation

<Installation packages="@notion-kit/ui" registryName="button-default" />

## API reference

### Button

<TypeTable
	type={{
		size: {
			type: '"xs" | "sm" | "md" | "lg" | "circle" | null',
			description: "The size of the button.",
		},
	}}
/>
````

Extend the API reference to cover the component's public props. Inside `TypeTable` strings, union pipes need no escaping. Escape pipes as `\|` in Markdown tables.

### Document TypeTable props

Use `description` to explain what the prop does. Keep the displayed type in `type`.
When `type` shows a short name or alias, use `typeDescription` for the full signature.
For `React.MouseEventHandler<HTMLElement>`, set `typeDescription` to `(event: React.MouseEvent<HTMLElement>) => void`.

For function props, apply these rules:

- Add `parameters` in declaration order. Give each parameter a `name` and `description`.
- Use the parameter’s `type` field for its type and `description` for its purpose and optionality.
- For functions with no arguments, omit `parameters`.
- Add `returns` with the exact return type, including `void`, promises, and unions.
- For callback aliases, inspect the underlying signature before adding parameter and return information.
- For unions that accept a function, preserve the union in `type` or `typeDescription`. Describe the function variant with `parameters` and `returns`.

For named types, use `typeDescriptionLink` to link the displayed `type` to its reference.
This field works without `typeDescription`. It does not link the expanded `typeDescription` text.
Use the definition's page or heading anchor. Check the rendered anchor before adding the link.

For example, document a page-selection callback and link its `Page` type:

```mdx
<TypeTable
	type={{
		page: {
			type: "Page",
			typeDescriptionLink: "/docs/objects/page",
			description: "The selected page.",
		},
		onSelect: {
			type: "(page: Page) => void",
			parameters: [
				{ name: "page", type: "Page", description: "The selected page." },
			],
			returns: "void",
			description: "Called when a page is selected.",
		},
		onClose: {
			type: "() => void",
			returns: "void",
			description: "Called when the popup closes.",
		},
	}}
/>
```
