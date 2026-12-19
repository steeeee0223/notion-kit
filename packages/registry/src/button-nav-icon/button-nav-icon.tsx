import { Icon } from "@notion-kit/icons";
import { Button } from "@notion-kit/ui/primitives";

export default function NavIcon() {
  return (
    <Button variant="ghost" size="icon-sm" aria-label="Comments">
      <Icon.CommentFilled className="size-4" />
    </Button>
  );
}
