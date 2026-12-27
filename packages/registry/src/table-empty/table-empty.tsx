"use client";

import {
  Table,
  TableBody,
  TableEmptyCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@notion-kit/ui/primitives";

export default function EmptyExample() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-9">#</TableHead>
          <TableHead className="min-w-20">Name</TableHead>
          <TableHead className="w-40">Status</TableHead>
          <TableHead className="min-w-20">User</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableEmptyCell colSpan={4}>No data.</TableEmptyCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
