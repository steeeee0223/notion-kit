import { useMemo } from "react";

import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteFilterHeader,
  AutocompleteGroup,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteRow,
  AutocompleteStatus,
  Spinner,
  TextLink,
} from "@/primitives";

import { useUnsplash, type UnsplashImage } from "./use-unsplash";

export interface UnsplashProps {
  /** @param apiKey - Unsplash Access Key */
  apiKey: string;
  onSelect?: (image: UnsplashImage) => void;
}

function getImageLabel(image: UnsplashImage) {
  return image.description ?? `Unsplash image by ${image.user.name}`;
}

function chunk<T>(arr: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size));
  }
  return result;
}

interface UnsplashGroup {
  items: UnsplashImage[];
}

function UnsplashImageGrid({ onSelect }: Pick<UnsplashProps, "onSelect">) {
  return (
    <AutocompleteList>
      {(group: UnsplashGroup) => (
        <AutocompleteGroup>
          {chunk(group.items, 4).map((row) => (
            <AutocompleteRow
              key={row.map((image) => image.id).join("-")}
              className="grid w-full grid-cols-4"
            >
              {row.map((image) => (
                <AutocompleteItem
                  key={image.id}
                  value={image}
                  label={getImageLabel(image)}
                  aria-label={getImageLabel(image)}
                  onClick={() => onSelect?.(image)}
                  render={
                    <div className="block aspect-video h-auto cursor-pointer rounded-sm p-[3px] select-none data-highlighted:bg-bacTerTra" />
                  }
                >
                  <img
                    src={image.urls.small}
                    alt={image.description ?? "unsplash"}
                    className="h-16 w-full rounded-sm object-cover object-center"
                    referrerPolicy="same-origin"
                  />
                  <div className="mt-0.5 mb-1 w-full truncate text-xs text-texTer">
                    by{" "}
                    <TextLink
                      render={
                        <a
                          href={image.user.links.html}
                          target="_blank"
                          rel="noreferrer noopener"
                          onClick={(event) => event.stopPropagation()}
                        >
                          {image.user.name}
                        </a>
                      }
                    />
                  </div>
                </AutocompleteItem>
              ))}
            </AutocompleteRow>
          ))}
        </AutocompleteGroup>
      )}
    </AutocompleteList>
  );
}

/**
 * An `Unsplash` image browser
 */
export function Unsplash({ apiKey, onSelect }: UnsplashProps) {
  const {
    images = [],
    isLoading,
    query,
    status,
    onValueChange,
  } = useUnsplash({
    apiKey,
  });

  const groups = useMemo(() => [{ items: images }], [images]);

  return (
    <Autocomplete
      grid
      inline
      open
      autoHighlight="always"
      openOnInputClick
      items={groups}
      value={query}
      filter={null}
      onValueChange={onValueChange}
      itemToStringValue={(image) => image.id}
    >
      <AutocompleteFilterHeader
        id="unsplash"
        aria-label="Search images"
        placeholder="Search for an image..."
      />
      <AutocompleteContent variant="inline" aria-busy={isLoading || undefined}>
        <AutocompleteStatus className="flex items-center gap-2">
          {isLoading ? (
            <>
              <Spinner className="fill-icoTer" />
              Searching...
            </>
          ) : (
            status
          )}
        </AutocompleteStatus>
        <AutocompleteEmpty>No result found.</AutocompleteEmpty>
        <UnsplashImageGrid onSelect={onSelect} />
      </AutocompleteContent>
    </Autocomplete>
  );
}
