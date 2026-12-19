import { TextLink } from "@notion-kit/ui/primitives";

export default function Demo() {
  return (
    <p className="text-sm">
      Read the{" "}
      <TextLink
        render={
          <a
            href="https://www.notion.com/help"
            target="_blank"
            rel="noreferrer"
          >
            help center
          </a>
        }
      />{" "}
      or{" "}
      <TextLink variant="blue" onClick={() => window.print()}>
        print this page
      </TextLink>
      .
    </p>
  );
}
