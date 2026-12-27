import { useEffect, useId, useState } from "react";
import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";

import { cn } from "@notion-kit/cn";
import type { RegistryIndex } from "@notion-kit/registry";
import { Button, Spinner } from "@notion-kit/ui/primitives";

import { registryStories } from "@/stories/registry.story";

const sources = import.meta.glob<string>(
  [
    "../../../../packages/registry/src/*/*.{ts,tsx}",
    "!../../../../packages/registry/src/*/index.ts",
  ],
  { query: "?raw", import: "default" },
);

interface SourceFile {
  filename: string;
  code: string;
}

async function loadSources(name: RegistryIndex) {
  const directory = `../../../../packages/registry/src/${name}/`;
  const files = Object.entries(sources).filter(([path]) =>
    path.startsWith(directory),
  );
  return Promise.all(
    files.map(async ([path, load]) => ({
      filename: path.slice(directory.length),
      code: await load(),
    })),
  );
}

function ExampleCode({ name }: { name: RegistryIndex }) {
  const [files, setFiles] = useState<SourceFile[]>();

  useEffect(() => {
    let active = true;
    void loadSources(name).then(
      (result) => {
        if (active) setFiles(result);
      },
      () => {
        if (active) setFiles([]);
      },
    );
    return () => {
      active = false;
    };
  }, [name]);

  if (!files) {
    return (
      <div className="mt-3 grid h-28 place-items-center text-texSec">
        <Spinner />
      </div>
    );
  }
  const [first] = files;
  if (!first) return <p>Could not load the example code.</p>;
  if (files.length === 1) return <CodePreview file={first} />;

  return (
    <Tabs
      items={files.map((file) => file.filename)}
      defaultValue={`${name}.tsx`}
    >
      {files.map((file) => (
        <Tab key={file.filename} value={file.filename}>
          <CodePreview file={file} />
        </Tab>
      ))}
    </Tabs>
  );
}

function CodePreview({ file }: { file: SourceFile }) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="relative mt-3">
      <DynamicCodeBlock
        lang={file.filename.endsWith(".tsx") ? "tsx" : "ts"}
        code={file.code}
        codeblock={{
          viewportProps: {
            id,
            className: expanded ? "max-h-none" : "max-h-28 overflow-hidden",
            tabIndex: expanded ? 0 : -1,
          },
        }}
      />
      <div
        className={cn(
          "flex justify-center py-2",
          !expanded &&
            "absolute inset-x-px bottom-px rounded-b-xl bg-linear-to-t from-(--color-fd-card) via-(--color-fd-card) to-transparent pt-8",
        )}
      >
        <Button
          type="button"
          size="sm"
          aria-controls={id}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Collapse Code" : "Expand Code"}
        </Button>
      </div>
    </div>
  );
}

export function RegistryStory({
  name,
  showCode = false,
}: {
  name: RegistryIndex;
  showCode?: boolean;
}) {
  const story = registryStories[name];
  return (
    <>
      <story.WithControl />
      {showCode && <ExampleCode key={name} name={name} />}
    </>
  );
}
