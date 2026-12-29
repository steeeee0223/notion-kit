import { useState } from "react";

import { Icon } from "@notion-kit/icons";
import {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteEmpty,
  AutocompleteFilterHeader,
  AutocompleteGroup,
  AutocompleteItem,
  AutocompleteList,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  TextLink,
} from "@notion-kit/ui/primitives";

const pages = ["Meeting notes", "Project plan", "Release notes"];

export function EmptyMenu() {
  return (
    <div className="mx-auto max-w-sm overflow-hidden rounded-xl border border-borPriTra bg-popBac">
      <Autocomplete inline items={pages} defaultValue="budget">
        <AutocompleteFilterHeader
          aria-label="Search pages"
          placeholder="Search pages"
        />
        <AutocompleteEmpty>No pages found</AutocompleteEmpty>
        <AutocompleteList>
          <AutocompleteGroup>
            <AutocompleteCollection>
              {(page: string) => (
                <AutocompleteItem key={page} value={page} label={page} />
              )}
            </AutocompleteCollection>
          </AutocompleteGroup>
        </AutocompleteList>
      </Autocomplete>
    </div>
  );
}

export function EmptyExamples() {
  const [inTrash, setInTrash] = useState(false);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Empty className="rounded-xl border border-borPriTra bg-popBac">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Icon.Trash />
          </EmptyMedia>
          <EmptyTitle>No results</EmptyTitle>
        </EmptyHeader>
      </Empty>
      <Empty className="rounded-xl border border-borPriTra bg-popBac">
        <EmptyHeader>
          <EmptyTitle>{inTrash ? "Trash is empty" : "No results"}</EmptyTitle>
          <EmptyDescription>
            {inTrash
              ? "There are no deleted pages to search."
              : "Some results may be in your deleted pages."}
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <TextLink variant="blue" onClick={() => setInTrash(!inTrash)}>
            {inTrash ? "Back to search" : "Search deleted pages"}
          </TextLink>
        </EmptyContent>
      </Empty>
    </div>
  );
}
