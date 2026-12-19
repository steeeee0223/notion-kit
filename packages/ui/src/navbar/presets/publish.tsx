import { useState, useTransition } from "react";

import { useCopyToClipboard, useOrigin } from "@notion-kit/hooks";
import { Icon } from "@notion-kit/icons";
import type { Page } from "@notion-kit/schemas";

import {
  Button,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
} from "@/primitives";

import { NavbarItem } from "../core";

interface PublishProps {
  page: Page;
  onUpdate?: (id: string, isPublished: boolean) => void;
}

export function Publish({ page, onUpdate }: PublishProps) {
  const [isPublished, setIsPublished] = useState(page.isPublished);

  /** Url */
  const origin = useOrigin();
  const url = `${origin}${page.publicUrl ?? ""}`;
  /** Copy */
  const [isCopied, setIsCopied] = useState(false);
  const { copy } = useCopyToClipboard({
    onSuccess: () => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 1000);
    },
  });
  /** Actions - Publish & Unpublish */
  const [isPending, startTransition] = useTransition();
  const handlePublish = () => {
    startTransition(() => {
      onUpdate?.(page.id, !isPublished);
      setIsPublished((prev) => !prev);
    });
    if (isPublished) toast.success(`Unpublished Document: "${page.title}"`);
    else toast.success(`Published Document: "${page.title}"`);
  };

  return (
    <Popover>
      <PopoverTrigger
        render={
          <NavbarItem hint="Share or publish to the web" className="ml-1">
            Share
            {isPublished && <Icon.Globe className="fill-bluIcoAccPri" />}
          </NavbarItem>
        }
      />
      <PopoverContent className="w-100" align="end" alignOffset={8}>
        <Tabs defaultValue="publish" className="relative my-0.5 w-full">
          <TabsList>
            <TabsTrigger value="publish">Publish</TabsTrigger>
          </TabsList>
          <TabsContent value="publish" className="p-5 pt-3">
            {isPublished ? (
              <div className="space-y-4">
                <div className="flex items-center gap-1 text-sm text-bluTexAccPri">
                  <Icon.Globe className="size-4 animate-pulse fill-current" />
                  <p className="font-medium">This note is live on web.</p>
                </div>
                <div className="flex items-center">
                  <Input
                    variant="plain"
                    className="flex-1 truncate rounded-r-none border-r-0"
                    value={url}
                    disabled
                  />
                  <Button
                    size="icon-sm"
                    aria-label="Copy link"
                    onClick={() => copy(url)}
                    disabled={isCopied}
                    className="rounded-l-none"
                  >
                    {isCopied ? <Icon.Check /> : <Icon.Duplicate />}
                  </Button>
                </div>
                <Button
                  size="sm"
                  variant="soft"
                  color="red"
                  className="w-full"
                  disabled={isPending}
                  onClick={handlePublish}
                >
                  Unpublish
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2">
                <Icon.Globe className="size-8 text-texSec" />
                <p className="text-sm font-medium">Publish to web</p>
                <span className="text-xs text-texTer">
                  Create a website with Notion
                </span>
                <Button
                  variant="solid"
                  disabled={isPending || page.isArchived}
                  onClick={handlePublish}
                  className="mt-2 w-full"
                  size="sm"
                >
                  Publish
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}
