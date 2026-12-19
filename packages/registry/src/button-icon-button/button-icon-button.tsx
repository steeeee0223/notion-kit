import { Icon } from "@notion-kit/icons";
import { Button } from "@notion-kit/ui/primitives";

export default function IconButton() {
  return (
    <Button size="icon-lg" aria-label="Text style">
      <Icon.TypesText className="size-4" />
    </Button>
  );
}
