"use client";

import { ThemeProvider, ThemeToggle } from "@notion-kit/ui/primitives";

export default function ThemePicker() {
  return (
    <ThemeProvider attribute="class" storageKey="notion-kit-demo-theme">
      <ThemeToggle />
    </ThemeProvider>
  );
}
