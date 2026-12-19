"use client";

import { useMemo, useState } from "react";

import type { Plan } from "@notion-kit/schemas";
import { Button } from "@notion-kit/ui/primitives";

import { contentColumns, getHighlightColumns } from "./columns";
import { contentTables, highlightData } from "./data";
import { DataTable } from "./data-table";

interface PlansTableProps {
  canUpgrade?: boolean;
  onUpgrade?: (plan: Plan) => void;
}

export function PlansTable({ canUpgrade, onUpgrade }: PlansTableProps) {
  const [toggle, setToggle] = useState(true);
  const highlightTable = useMemo(() => {
    const column = getHighlightColumns(canUpgrade, onUpgrade);
    return <DataTable type="highlight" columns={column} data={highlightData} />;
  }, [canUpgrade, onUpgrade]);

  return (
    <div className="relative flex w-full flex-col items-center">
      <div className="sticky top-[-36px] z-10 w-full">{highlightTable}</div>
      {!toggle && (
        <div className="flex w-full flex-col gap-7 py-[22px] opacity-100">
          {contentTables.map(({ title, data }) => (
            <div key={title} className="flex w-full flex-col gap-3">
              <div className="px-3 text-xs font-semibold text-texSec">
                {title}
              </div>
              <DataTable type="content" columns={contentColumns} data={data} />
            </div>
          ))}
        </div>
      )}
      <Button
        variant="ghost"
        size="sm"
        color="primary"
        className="font-semibold"
        onClick={() => setToggle((prev) => !prev)}
      >
        {toggle ? "Compare all features" : "Collapse"}
      </Button>
    </div>
  );
}
