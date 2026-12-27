import { useState } from "react";

import {
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@notion-kit/ui/primitives";

import theme from "../../../../../tooling/tailwind/theme.css?raw";

const families = [
  ["Text", /^tex/],
  ["Icons", /^ico/],
  ["Borders", /^bor/],
  ["Backgrounds", /^bac/],
  ["Buttons", /^(but|outBut|closeBut)/],
  ["Timeline and surfaces", /^(tim|con|pop)/],
  ["Gray", /^gra/],
  ["Brown", /^bro/],
  ["Orange", /^ora/],
  ["Yellow", /^yel/],
  ["Green", /^gre/],
  ["Teal", /^tea/],
  ["Blue", /^blu/],
  ["Purple", /^pur/],
  ["Pink", /^pin/],
  ["Red", /^red/],
] as const;

function colors(css: string) {
  const values = new Map<string, string>();
  for (const [, name, value] of css.matchAll(/--nk-(\w+):\s*([^;]+);/g)) {
    if (name && value) values.set(name, value);
  }
  return values;
}

const [base = "", overrides = ""] = theme.split(/\.dark\s*\{/);
const light = colors(base);
const dark = new Map([...light, ...colors(overrides)]);
const names = Array.from(
  theme.matchAll(/--color-(\w+):/g),
  (match) => match[1]!,
);
const groups = families.map(([label, pattern]) => ({
  label,
  id: label.toLowerCase().replaceAll(" ", "-"),
  names: names.filter((name) => pattern.test(name)),
}));

function Swatch({ name, mode }: { name: string; mode: "light" | "dark" }) {
  const values = mode === "dark" ? dark : light;
  const value = values
    .get(name)
    ?.replace(
      /var\(--nk-(\w+)\)/g,
      (ref, key: string) => values.get(key) ?? ref,
    );
  return (
    <TableCell className="py-2">
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
        <div
          className="w-16 overflow-hidden rounded-md ring-1 ring-borPriTra"
          style={{ backgroundColor: values.get("bacPri") }}
        >
          <div className="h-8" style={{ backgroundColor: value }} />
        </div>
        <span className="font-mono text-xs break-all">{value}</span>
      </div>
    </TableCell>
  );
}

export function ColorPalette() {
  const [query, setQuery] = useState("");
  const filter = query
    .trim()
    .toLowerCase()
    .replace(/^--nk-/, "");
  const results = groups
    .map(({ id, label, names }) => ({
      id,
      label,
      names: names.filter(
        (name) =>
          label.toLowerCase().includes(filter) ||
          name.toLowerCase().includes(filter),
      ),
    }))
    .filter((group) => group.names.length);
  return (
    // eslint-disable-next-line better-tailwindcss/no-unknown-classes -- Fumadocs typography utility.
    <div className="not-prose text-texPri">
      <Input
        search
        clear
        aria-label="Filter colors"
        placeholder="Search tokens or color families"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onCancel={() => setQuery("")}
      />
      <nav
        aria-label="Color families"
        className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm"
      >
        {results.map(({ id, label }) => (
          <a
            key={label}
            href={`#${id}`}
            className="text-texSec hover:text-texPri hover:underline"
          >
            {label}
          </a>
        ))}
      </nav>
      {!results.length && <p role="status">No matching colors.</p>}
      {results.map(({ id, label, names }) => (
        <section key={label} id={id} className="mt-8 scroll-mt-24">
          <h2 className="mb-3 text-lg font-semibold">
            {label}{" "}
            <span className="ml-1 text-sm font-normal text-texSec">
              {names.length}
            </span>
          </h2>
          <Table aria-label={label} className="table-fixed">
            <TableHeader>
              <TableRow>
                {["Token", "Light", "Dark"].map((title) => (
                  <TableHead key={title} scope="col">
                    {title}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {names.map((name) => (
                <TableRow key={name}>
                  <TableHead
                    scope="row"
                    className="pr-2 font-mono break-all text-texPri"
                  >
                    {name}
                  </TableHead>
                  <Swatch name={name} mode="light" />
                  <Swatch name={name} mode="dark" />
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      ))}
    </div>
  );
}
