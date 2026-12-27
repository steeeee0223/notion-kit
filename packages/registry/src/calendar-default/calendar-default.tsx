"use client";

import { useState } from "react";

import { Calendar } from "@notion-kit/ui/primitives";

export default function PickDate() {
  const [day, setDay] = useState<Date>();
  return (
    <Calendar
      mode="single"
      selected={day}
      onSelect={setDay}
      footer={day?.toLocaleDateString() ?? "Pick a date"}
    />
  );
}
