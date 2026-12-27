"use client";

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@notion-kit/ui/primitives";

export default function ProjectCard() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Launch plan</CardTitle>
        <CardDescription>Updated today</CardDescription>
      </CardHeader>
      <CardContent className="px-6 pb-4 text-sm">
        Three tasks are ready for review.
      </CardContent>
      <CardFooter>
        <Button render={<a href="/docs" aria-label="Open documentation" />}>
          Open documentation
        </Button>
      </CardFooter>
    </Card>
  );
}
