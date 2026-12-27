"use client";

import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@notion-kit/ui/primitives";

export default function PageDetails() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button />}>Page details</DrawerTrigger>
      <DrawerContent className="bg-bacPri shadow-out-lg">
        <DrawerHeader>
          <DrawerTitle>Launch plan</DrawerTitle>
          <DrawerDescription>Last edited by Ada today.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
