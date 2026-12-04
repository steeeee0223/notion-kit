import { COLOR, type Color } from "@notion-kit/utils";

const COLORS = Object.keys(COLOR) as Color[];

/**
 * @summary The tag color of a person or related row
 * @description References have no stored color, so the first character of the
 * name picks one: the same name always shows the same color.
 */
export function getReferenceColor(name: string): Color {
  const code = name.codePointAt(0);
  return code === undefined ? "default" : COLORS[code % COLORS.length]!;
}
