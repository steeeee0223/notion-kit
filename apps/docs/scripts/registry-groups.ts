export const groups = [
  "alert-dialog",
  "autocomplete",
  "avatar",
  "badge",
  "breadcrumb",
  "button",
  "calendar",
  "card",
  "checkbox",
  "code-block",
  "collapsible",
  "combobox",
  "command",
  "context-menu",
  "cover",
  "dialog",
  "drawer",
  "dropdown-menu",
  "field",
  "form",
  "hover-card",
  "icon-block",
  "icon-menu",
  "input",
  "kanban",
  "label",
  "login-form",
  "map",
  "meter",
  "navbar",
  "navigation-menu",
  "popover",
  "radio-group",
  "resizable",
  "scroll-area",
  "select",
  "selectable",
  "separator",
  "settings-panel",
  "sheet",
  "sidebar",
  "single-image-dropzone",
  "skeleton",
  "sortable",
  "spinner",
  "switch",
  "table",
  "table-view",
  "tabs",
  "tags-input",
  "textarea",
  "theme",
  "timeline",
  "toast",
  "toolbar",
  "tooltip",
  "tree",
  "unsplash",
];

export function groupRegistry(entries: readonly string[]) {
  const byGroup = new Map<string, string[]>(groups.map((group) => [group, []]));
  const ungrouped = new Set<string>();
  for (const name of entries) {
    let prefix = name;
    while (!byGroup.has(prefix) && prefix.includes("-")) {
      prefix = prefix.slice(0, prefix.lastIndexOf("-"));
    }
    const names = byGroup.get(prefix);
    if (names) names.push(name);
    else ungrouped.add(name);
  }
  for (const [group, names] of byGroup) {
    if (!names.length) throw new Error(`Empty registry group: ${group}`);
  }
  if (ungrouped.size)
    throw new Error(`Ungrouped registry entries: ${[...ungrouped].join(", ")}`);
  return byGroup;
}
