"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@notion-kit/ui/primitives";

import { todos, users } from "./data";

export default function StripedExample() {
  return (
    <Table variant="striped">
      <TableHeader>
        <TableRow>
          <TableHead className="w-9">#</TableHead>
          <TableHead className="min-w-20">Name</TableHead>
          <TableHead className="w-40">Status</TableHead>
          <TableHead className="min-w-20">User</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {todos.map((todo) => (
          <TableRow key={todo.id}>
            <TableCell>{todo.id}</TableCell>
            <TableCell>{todo.title}</TableCell>
            <TableCell>
              {todo.completed ? "Completed" : "Not Completed"}
            </TableCell>
            <TableCell>{users[todo.userId]}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
