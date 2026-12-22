"use client";

import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockToolbar,
} from "@notion-kit/code-block";

const sampleCode = `function greet(name: string) {
  return name;
  const message = "Hello " + name;
  return message;
}

greet("Sam");`;

export default function Annotations() {
  return (
    <CodeBlock
      annotatable
      className="w-full"
      defaultValue={{
        code: sampleCode,
        lang: "typescript",
        lineNumbers: true,
        annotations: { removed: [2], added: [[3, 4]], highlighted: [7] },
      }}
    >
      <CodeBlockToolbar />
      <CodeBlockContent />
    </CodeBlock>
  );
}
