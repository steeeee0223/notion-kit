import { Icon } from "@notion-kit/icons";
import {
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  CloseButton,
  TextLink,
} from "@notion-kit/ui/primitives";

const choices = [
  ["outline", "primary", "Cancel", Icon.Plus],
  ["outline", "secondary", "Copy", Icon.Duplicate],
  ["ghost", "primary", "Today", Icon.Plus],
  ["ghost", "secondary", "Settings", Icon.Settings],
  ["ghost", "tertiary", "New page", Icon.Plus],
  ["solid", "blue", "Create", Icon.Plus],
  ["solid", "red", "Confirm deletion", Icon.Close],
  ["soft", "blue", "Invite", Icon.Plus],
  ["soft", "red", "Delete workspace", Icon.Close],
] as const;

const layout =
  "space-y-4 rounded-xl border border-borPriTra bg-bacPri p-4 text-sm text-texPri [&_h3]:text-base [&_h3]:font-semibold";
const caption = "font-mono text-xs font-normal text-texSec";
const table =
  "w-full min-w-[640px] text-center [&_tbody_tr]:border-t [&_tbody_tr]:border-borSec [&_th]:font-mono [&_th]:text-xs [&_th]:font-normal [&_th]:text-texSec [&_tr]:h-11";

export function ButtonAppearance() {
  return (
    <div className={layout}>
      <h3>Variant and color</h3>
      <div className="overflow-x-auto">
        <table className={table}>
          <thead>
            <tr>
              {["Variant", "Color", "Text + icon", "Icon only", "Disabled"].map(
                (title) => (
                  <th key={title}>{title}</th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {choices.map(([variant, color, label, Glyph]) => {
              const props = { variant, color };
              return (
                <tr key={label}>
                  <th scope="row">{variant}</th>
                  <th>{color}</th>
                  <td>
                    <Button {...props}>
                      <Glyph />
                      {label}
                    </Button>
                  </td>
                  <td>
                    <Button {...props} size="icon-sm" aria-label={label}>
                      <Glyph />
                    </Button>
                  </td>
                  <td>
                    <Button {...props} disabled>
                      <Glyph />
                      {label}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <h3>Size</h3>
      <div className="grid grid-cols-2 gap-y-4 text-center sm:grid-cols-3 xl:grid-cols-6 [&_figure]:flex [&_figure]:h-10 [&_figure]:items-center [&_figure]:justify-center [&_figure]:gap-2">
        <div>
          <figure>
            <Button size="icon-2xs" aria-label="Settings">
              <Icon.Settings />
            </Button>
          </figure>
          <span className={caption}>icon-2xs · 20px</span>
        </div>
        {(["xs", "sm", "md", "lg"] as const).map((size, i) => (
          <div key={size}>
            <figure>
              <Button size={size}>Share</Button>
              <Button size={`icon-${size}`} aria-label="Settings">
                <Icon.Settings />
              </Button>
            </figure>
            <span className={caption}>
              {size} · {24 + i * 4}px
            </span>
          </div>
        ))}
        <div>
          <figure>
            <CloseButton aria-label="Close" />
          </figure>
          <span className={caption}>Close · 18px</span>
        </div>
      </div>
    </div>
  );
}

const ghostStates = [
  "Focus",
  "Rest",
  "Hover",
  "Active",
  "Toggled on",
  "Disabled",
];
const linkStates = ["Rest", "Hover", "Focus"];
const closeStates = ["Rest", "Hover", "Active", "Focus", "Disabled"];

// Show simultaneous pseudo-states without moving keyboard focus.
const emphasis = {
  primary: "",
  secondary: "fill-icoPri text-texPri",
  tertiary: "fill-icoSec text-texSec",
};

export function ButtonStates() {
  return (
    <div className={layout}>
      <h3>Ghost</h3>
      <div className="overflow-x-auto">
        <table className={table}>
          <thead>
            <tr>
              <th aria-label="Color" />
              {ghostStates.map((state) => (
                <th key={state}>{state}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(["primary", "secondary", "tertiary"] as const).map((color) => (
              <tr key={color}>
                <th scope="row">{color}</th>
                {ghostStates.map((state) => (
                  <td key={state}>
                    <Button
                      variant="ghost"
                      color={color}
                      disabled={state === "Disabled"}
                      aria-pressed={state === "Toggled on" || undefined}
                      className={
                        state === "Focus"
                          ? "shadow-focus-ring"
                          : state === "Hover"
                            ? `bg-butHovBac ${emphasis[color]}`
                            : state === "Active"
                              ? `bg-butPreBac ${emphasis[color]}`
                              : undefined
                      }
                    >
                      <Icon.Plus />
                      New
                    </Button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>TextLink</h3>
      <div className="overflow-x-auto">
        <table className={table}>
          <thead>
            <tr>
              <th>Variant</th>
              {linkStates.map((state) => (
                <th key={state}>{state}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(["default", "blue"] as const).map((variant) => (
              <tr key={variant}>
                <th scope="row">{variant}</th>
                {linkStates.map((state) => (
                  <td key={state}>
                    <TextLink
                      variant={variant}
                      className={
                        state === "Hover"
                          ? "text-redTexAccPri"
                          : state === "Focus"
                            ? "underline decoration-2 underline-offset-2"
                            : undefined
                      }
                    >
                      {variant === "default"
                        ? "Learn more"
                        : "Forgot your password?"}
                    </TextLink>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>ButtonGroup</h3>
      <div className="flex flex-wrap items-center justify-around gap-4 rounded-lg bg-bacSec p-4">
        <ButtonGroup aria-label="Page">
          <Button>Copy</Button>
          <Button>Move</Button>
          <Button>Archive</Button>
        </ButtonGroup>
        <ButtonGroup aria-label="Code">
          <Button size="icon-xs" variant="ghost" aria-label="Copy">
            <Icon.Duplicate />
          </Button>
          <ButtonGroupSeparator />
          <Button size="icon-xs" variant="ghost" aria-label="Caption">
            <Icon.Caption />
          </Button>
          <ButtonGroupSeparator />
          <Button size="icon-xs" variant="ghost" aria-label="More">
            <Icon.Dots />
          </Button>
        </ButtonGroup>
        {(["blue", "red"] as const).map((color) => {
          const action = color === "blue" ? "Invite" : "Delete";
          return (
            <ButtonGroup
              key={color}
              aria-label={action}
              className="shadow-button"
            >
              <Button variant="solid" color={color} className="shadow-none">
                {action}
              </Button>
              <Button
                variant="solid"
                color={color}
                size="icon-sm"
                className="shadow-none inset-shadow-[1px_0_0_var(--nk-borPriTra)] rtl:inset-shadow-[-1px_0_0_var(--nk-borPriTra)]"
                aria-label={`More ${action} options`}
              >
                <Icon.Chevron side="down" />
              </Button>
            </ButtonGroup>
          );
        })}
      </div>
      <h3>CloseButton · 18px</h3>
      <div className="grid grid-cols-3 gap-y-5 sm:grid-cols-5">
        {closeStates.map((state) => (
          <figure key={state} className="flex flex-col items-center gap-3">
            <CloseButton
              aria-label="Close"
              disabled={state === "Disabled"}
              className={
                state === "Focus"
                  ? "shadow-focus-ring"
                  : state === "Hover" || state === "Active"
                    ? "bg-closeButHovBac"
                    : undefined
              }
            />
            <figcaption className={caption}>{state}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
