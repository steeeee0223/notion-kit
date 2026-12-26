"use client";

import {
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@notion-kit/ui/primitives";

export default function PageSettings() {
  return (
    <Sheet>
      <SheetTrigger render={<Button />}>Page settings</SheetTrigger>
      <SheetContent className="max-w-sm">
        <SheetHeader>
          <SheetTitle typography="h2">Page settings</SheetTitle>
          <SheetDescription>Choose how to display this page.</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  );
}
