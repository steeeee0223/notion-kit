import { typography } from "@notion-kit/ui/primitives";

const samples = [
  ["h1", "Product roadmap"],
  ["h2", "Upcoming releases"],
  ["h3", "Mobile improvements"],
  ["body", "Review the latest changes with your team."],
  ["label", "Last updated"],
  ["desc", "Edited two hours ago"],
] as const;

export function TypeScale() {
  return (
    // eslint-disable-next-line better-tailwindcss/no-unknown-classes -- Fumadocs typography utility.
    <dl className="not-prose divide-y divide-borPriTra rounded-xl border border-borPriTra bg-bacPri px-5 text-texPri">
      {samples.map(([type, text]) => (
        <div
          key={type}
          className="grid items-center gap-2 py-5 sm:grid-cols-[1fr_15rem]"
        >
          <dt className="flex flex-col gap-1 font-mono text-xs sm:col-start-2">
            <span className="font-semibold">{type}</span>
            <span className="text-texSec">{typography(type)}</span>
          </dt>
          <dd className="sm:col-start-1 sm:row-start-1">
            <span className={typography(type)}>{text}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
