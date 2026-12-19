import { Button } from "@notion-kit/ui/primitives";

const variants = ["solid", "soft", "outline", "ghost"] as const;

export default function Demo() {
  return (
    <div className="grid grid-cols-4 gap-2">
      {variants.map((variant) => (
        <Button key={variant} variant={variant} size="md">
          {variant}
        </Button>
      ))}
    </div>
  );
}
