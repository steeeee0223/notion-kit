import { Button, ButtonGroup } from "@notion-kit/ui/primitives";

export default function Demo() {
  return (
    <ButtonGroup aria-label="Page actions">
      <Button variant="ghost">Edit</Button>
      <Button variant="ghost">Duplicate</Button>
    </ButtonGroup>
  );
}
