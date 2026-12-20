import { Button } from "@notion-kit/ui/primitives";

const variants = [
  "outline:primary",
  "outline:secondary",
  "ghost:primary",
  "ghost:secondary",
  "ghost:tertiary",
  "solid:blue",
  "solid:red",
  "soft:blue",
  "soft:red",
] as const;

export default function Demo() {
  return (
    <div className="grid grid-cols-2 gap-2 min-[480px]:grid-cols-3">
      {variants.map((variant) => (
        <Button key={variant} variant={variant} size="md">
          {variant}
        </Button>
      ))}
    </div>
  );
}
