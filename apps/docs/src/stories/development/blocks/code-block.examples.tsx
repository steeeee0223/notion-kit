import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockToolbar,
  MermaidPreview,
} from "@notion-kit/code-block";

const sampleMermaidSequence = `sequenceDiagram
    participant U as User
    participant C as Client
    participant S as Server
    participant DB as Database

    U->>C: Enter credentials
    C->>S: POST /api/login
    S->>DB: Query user
    DB-->>S: User data
    S-->>C: JWT Token
    C-->>U: Redirect to dashboard
`;

export function MermaidPreviewingExample() {
  return (
    <CodeBlock
      className="w-150"
      defaultValue={{ code: sampleMermaidSequence, lang: "mermaid" }}
    >
      <MermaidPreview />
    </CodeBlock>
  );
}

export function AnnotationsExample() {
  return (
    <CodeBlock
      annotatable
      className="w-120"
      defaultValue={{
        lang: "typescript",
        code: "function greet(name: string) {\n  return name;\n  const message = 'Hello ' + name;\n  return message;\n}\n\ngreet('Sam');",
        lineNumbers: true,
        annotations: { removed: [2], added: [[3, 4]], highlighted: [7] },
      }}
    >
      <CodeBlockToolbar />
      <CodeBlockContent />
    </CodeBlock>
  );
}
