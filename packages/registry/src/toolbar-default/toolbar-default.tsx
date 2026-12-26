"use client";

import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarLink,
  ToolbarSeparator,
} from "@notion-kit/ui/primitives";

export default function PageToolbar() {
  return (
    <Toolbar aria-label="Page actions">
      <ToolbarGroup aria-label="Edit">
        <ToolbarButton>Rename</ToolbarButton>
        <ToolbarButton>Duplicate</ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarLink href="/docs">Help</ToolbarLink>
    </Toolbar>
  );
}
