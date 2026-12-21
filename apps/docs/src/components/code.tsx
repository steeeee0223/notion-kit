import { cn } from "@notion-kit/cn";

interface CodeProps {
  className?: string;
  title?: string;
  codeObject: unknown;
}

export function Code({ className, title, codeObject }: CodeProps) {
  return (
    <div
      className={cn("flex max-h-100 flex-col gap-2 overflow-hidden", className)}
    >
      {title && <h3 className="text-sm font-semibold">{title}</h3>}
      <code className="w-full overflow-auto rounded-md bg-bacSecTra p-2">
        <pre className="text-xs">{JSON.stringify(codeObject, null, 2)}</pre>
      </code>
    </div>
  );
}
