import {
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { addDays, addMonths, addWeeks } from "date-fns";

import { useInputField } from "@notion-kit/hooks";
import {
  getRelatedDatabase,
  getRelatedRowOptions,
  updateFilterNode,
} from "@notion-kit/table-hook";
import type {
  FilterGroup,
  FilterRule,
  FilterValue,
} from "@notion-kit/table-hook";
import type {
  DateConfig,
  FilterOperandMetadata,
  PropertyReference,
  SelectConfig,
} from "@notion-kit/table-hook/plugins";
import {
  Button,
  Calendar,
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxClear,
  ComboboxCollection,
  ComboboxContent,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@notion-kit/ui/primitives";

import { getReferenceColor, OptionTag } from "@/common";
import { useRelatedDatabases, useTableViewCtx } from "@/table-contexts";

import {
  calendarDateKey,
  dateKeyToCalendarDate,
  formatDateValue,
  getFilterOptions,
  getRecordNumber,
  getTimeZone,
  omitRuleValue,
  parseDate,
} from "./utils";

export function OperandControl({
  rule,
  root,
}: {
  rule: FilterRule;
  root: FilterGroup;
}) {
  const { table } = useTableViewCtx();
  const property = table.getColumnInfo(rule.propertyId);
  const operator = table
    .getColumnPlugin(rule.propertyId)
    .filtering?.operators.find(({ id }) => id === rule.operator);

  if (!operator) return null;

  const metadata = operator.operand;
  const key = `${rule.id}:${rule.operator}:${operandDraftKey(
    rule.value,
    metadata,
    property.config as DateConfig,
  )}`;
  if (metadata.kind === "option" && metadata.getOptions)
    return (
      <ReferenceOptionsOperand
        key={key}
        rule={rule}
        root={root}
        metadata={metadata}
      />
    );

  return (
    <OperandControlContent
      key={key}
      rule={rule}
      root={root}
      metadata={metadata}
    />
  );
}

/** Options from the application's people or a relation's related rows. */
function ReferenceOptionsOperand({
  rule,
  root,
  metadata,
}: {
  rule: FilterRule;
  root: FilterGroup;
  metadata: Extract<FilterOperandMetadata, { kind: "option" }>;
}) {
  const { table, propertySources, local } = useRelatedDatabases();
  const { config } = table.getColumnInfo(rule.propertyId);
  const options = useMemo(
    () =>
      metadata.getOptions?.({
        config,
        sources: propertySources,
        getRelatedRows: (databaseId) => {
          const database = getRelatedDatabase(
            databaseId,
            local,
            propertySources,
          );
          return database ? getRelatedRowOptions(database) : [];
        },
      }) ?? [],
    [metadata, config, propertySources, local],
  );
  return (
    <ReferenceOperand
      rule={rule}
      root={root}
      options={options}
      multiple={metadata.multiple}
    />
  );
}

function OperandControlContent({
  rule,
  root,
  metadata,
}: {
  rule: FilterRule;
  root: FilterGroup;
  metadata: FilterOperandMetadata;
}) {
  switch (metadata.kind) {
    case "none":
      return null;
    case "option":
      return (
        <OptionOperand rule={rule} root={root} multiple={metadata.multiple} />
      );
    case "date-range":
      return <DateRangeOperand rule={rule} root={root} />;
    case "date":
      return <DateOperand rule={rule} root={root} />;
    case "number":
      return <NumericOperand rule={rule} root={root} />;
    case "relative-date":
      return <RelativeDateOperand rule={rule} root={root} />;
    case "text":
      return <TextOperand rule={rule} root={root} />;
  }
}

function operandDraftKey(
  value: FilterValue | undefined,
  metadata: FilterOperandMetadata,
  propertyConfig: DateConfig,
) {
  switch (metadata.kind) {
    case "date":
      return getTimeZone(propertyConfig);
    case "date-range":
      return `${JSON.stringify(value)}:${getTimeZone(propertyConfig)}`;
    case "none":
      return JSON.stringify(value);
    default:
      return "controlled";
  }
}

function NumericOperand({
  rule,
  root,
}: {
  rule: FilterRule;
  root: FilterGroup;
}) {
  const updateRule = useFilterRuleUpdate(root, rule.id);
  const persisted = typeof rule.value === "number" ? rule.value : undefined;
  const authoritative = persisted?.toString() ?? "";
  const { props } = useInputField({
    id: `filter-number-${rule.id}`,
    initialValue: authoritative,
    validate: (value) =>
      !value.trim() || parseNumericDraft(value, false) !== undefined,
    onUpdate: (value) => {
      if (!value.trim()) {
        updateRule(undefined);
        return;
      }
      const number = parseNumericDraft(value, false);
      if (number !== undefined) updateRule(number);
    },
    autoFocus: false,
    restoreInvalidValueOnBlur: true,
    reconcileCommittedValue: true,
  });
  return (
    <Input
      {...props}
      aria-label="Value"
      inputMode="decimal"
      className="min-w-24 flex-1"
    />
  );
}

function RelativeDateOperand({
  rule,
  root,
}: {
  rule: FilterRule;
  root: FilterGroup;
}) {
  const updateRule = useFilterRuleUpdate(root, rule.id);
  const amount = getRecordNumber(rule.value, "amount");
  const unit = getRelativeDateUnit(rule.value);
  const authoritative = amount?.toString() ?? "";
  const { props } = useInputField({
    id: `filter-relative-date-${rule.id}`,
    initialValue: authoritative,
    validate: (value) =>
      !value.trim() || parseNumericDraft(value, true) !== undefined,
    onUpdate: (value) => {
      if (!value.trim()) {
        updateRule(undefined);
        return;
      }
      const nextAmount = parseNumericDraft(value, true);
      if (nextAmount !== undefined) updateRule({ amount: nextAmount, unit });
    },
    autoFocus: false,
    restoreInvalidValueOnBlur: true,
    reconcileCommittedValue: true,
  });

  return (
    <div className="flex min-w-32 flex-1 gap-1">
      <Input
        {...props}
        aria-label="Relative date amount"
        inputMode="numeric"
        className="min-w-16 flex-1"
      />
      <Select
        items={RELATIVE_DATE_UNITS}
        value={unit}
        onValueChange={(nextUnit) => {
          if (nextUnit === null || amount === undefined) return;
          updateRule({ amount, unit: nextUnit });
        }}
      >
        <SelectTrigger
          aria-label="Relative date unit"
          className="w-24 border border-border"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {RELATIVE_DATE_UNITS.map(({ value, label }) => (
              <SelectItem key={value} value={value} label={label} />
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

const RELATIVE_DATE_UNITS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
] as const;

function getRelativeDateUnit(
  value: FilterValue | undefined,
): (typeof RELATIVE_DATE_UNITS)[number]["value"] {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return "day";
  const unit = value.unit;
  return typeof unit === "string" &&
    RELATIVE_DATE_UNITS.some(({ value }) => value === unit)
    ? (unit as (typeof RELATIVE_DATE_UNITS)[number]["value"])
    : "day";
}

function ReferenceOperand({
  rule,
  root,
  options,
  multiple,
}: {
  rule: FilterRule;
  root: FilterGroup;
  options: readonly PropertyReference[];
  multiple?: boolean;
}) {
  const updateRule = useFilterRuleUpdate(root, rule.id);
  const selected = (
    Array.isArray(rule.value) ? rule.value : [rule.value]
  ).filter((id) => typeof id === "string");
  const byId = new Map(options.map((option) => [option.id, option]));
  const label = (id: string) => byId.get(id)?.name ?? id;
  const display: OptionDisplay = {
    label,
    render: (id) => (
      <OptionTag name={label(id)} color={getReferenceColor(label(id))} />
    ),
  };
  const items = [...new Set([...options.map(({ id }) => id), ...selected])];

  return multiple ? (
    <MultipleOptionOperand
      items={items}
      display={display}
      value={selected}
      onValueChange={(value) => updateRule(value.length ? value : undefined)}
    />
  ) : (
    <SingleOptionOperand
      items={items}
      display={display}
      value={selected[0] ?? null}
      onValueChange={updateRule}
    />
  );
}

function OptionOperand({
  rule,
  root,
  multiple = false,
}: {
  rule: FilterRule;
  root: FilterGroup;
  multiple?: boolean;
}) {
  const { table } = useTableViewCtx();
  const updateRule = useFilterRuleUpdate(root, rule.id);
  const property = table.getColumnInfo(rule.propertyId);
  const options = getFilterOptions(property.config as SelectConfig);
  const optionsByName = new Map(options.map((option) => [option.name, option]));
  const display: OptionDisplay = {
    label: (name) => name,
    render: (name) => <OptionTag {...optionsByName.get(name)!} />,
  };
  const items = options.map(({ name }) => name);

  if (multiple) {
    const value =
      Array.isArray(rule.value) &&
      rule.value.every((value) => typeof value === "string")
        ? rule.value
        : [];
    return (
      <MultipleOptionOperand
        items={items}
        display={display}
        value={value}
        onValueChange={(value) => updateRule(value.length ? value : undefined)}
      />
    );
  }

  return (
    <SingleOptionOperand
      items={items}
      display={display}
      value={typeof rule.value === "string" ? rule.value : null}
      onValueChange={updateRule}
    />
  );
}

/** How an option value reads in the operand combobox */
interface OptionDisplay {
  /** Plain text, used for search and chips */
  label: (value: string) => string;
  render: (value: string) => ReactNode;
}

interface OptionOperandProps<TValue> {
  items: string[];
  display: OptionDisplay;
  value: TValue;
  onValueChange: (value: TValue) => void;
}

function SingleOptionOperand({
  items,
  display,
  value,
  onValueChange,
}: OptionOperandProps<string | null>) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  return (
    <Combobox
      items={items}
      itemToStringLabel={display.label}
      value={value}
      onValueChange={(value) => {
        if (value !== null) onValueChange(value);
      }}
    >
      <ComboboxTrigger
        ref={triggerRef}
        aria-label="Value select"
        className="h-7 min-w-24 flex-1 justify-start rounded-md border border-border bg-input px-2 text-primary"
      >
        <ComboboxValue>
          {(selected: string | null) =>
            selected ? (
              display.render(selected)
            ) : (
              <span className="text-sm text-secondary">Choose option</span>
            )
          }
        </ComboboxValue>
      </ComboboxTrigger>
      <ComboboxContent anchor={triggerRef} className="w-72 p-2">
        <ComboboxInput
          aria-label="Search options"
          placeholder="Search options"
          className="h-7 w-full rounded-md border border-border px-2"
        />
        <OptionComboboxList display={display} />
      </ComboboxContent>
    </Combobox>
  );
}

function MultipleOptionOperand({
  items,
  display,
  value,
  onValueChange,
}: OptionOperandProps<string[]>) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  return (
    <Combobox
      multiple
      items={items}
      itemToStringLabel={display.label}
      value={value}
      onValueChange={onValueChange}
    >
      <ComboboxTrigger
        ref={triggerRef}
        aria-label="Value select"
        className="h-7 min-w-24 flex-1 justify-start rounded-md border border-border bg-input px-2 text-primary"
      >
        <ComboboxValue>
          {(selected: string[]) =>
            selected.length ? (
              <>
                {display.render(selected[0]!)}
                {selected.length > 1 && (
                  <span className="ml-1 text-sm text-secondary">
                    +{selected.length - 1}
                  </span>
                )}
              </>
            ) : (
              <span className="text-sm text-secondary">Choose options</span>
            )
          }
        </ComboboxValue>
      </ComboboxTrigger>
      <ComboboxContent anchor={triggerRef} className="w-72 p-2">
        <div className="relative">
          <ComboboxChips hideClearButton className="pr-9">
            <ComboboxValue>
              {(selected: string[]) => (
                <>
                  {selected.map((item) => (
                    <ComboboxChip key={item}>
                      {display.label(item)}
                    </ComboboxChip>
                  ))}
                  <ComboboxChipsInput
                    aria-label="Search options"
                    placeholder="Search options"
                  />
                </>
              )}
            </ComboboxValue>
          </ComboboxChips>
          <ComboboxClear
            aria-label="Clear selected options"
            className="absolute top-1/2 right-1 -translate-y-1/2"
          />
        </div>
        <OptionComboboxList display={display} />
      </ComboboxContent>
    </Combobox>
  );
}

function OptionComboboxList({ display }: { display: OptionDisplay }) {
  return (
    <ComboboxList>
      <ComboboxGroup>
        <ComboboxCollection>
          {(item: string) => (
            <ComboboxItem
              key={item}
              value={item}
              label={display.render(item)}
            />
          )}
        </ComboboxCollection>
      </ComboboxGroup>
    </ComboboxList>
  );
}

function TextOperand({ rule, root }: { rule: FilterRule; root: FilterGroup }) {
  const updateRule = useFilterRuleUpdate(root, rule.id);
  const { props } = useInputField({
    id: `filter-text-${rule.id}`,
    initialValue: typeof rule.value === "string" ? rule.value : "",
    onUpdate: updateRule,
    autoFocus: false,
    reconcileCommittedValue: true,
  });

  return <Input {...props} aria-label="Value" className="min-w-24 flex-1" />;
}

function parseNumericDraft(value: string, relative: boolean) {
  const pattern = relative
    ? /^[+-]?\d+$/
    : /^[+-]?(?:\d+|\d*\.\d+)(?:[eE][+-]?\d+)?$/;
  if (!pattern.test(value)) return undefined;
  const number = Number(value);
  if (!Number.isFinite(number)) return undefined;
  if (relative && !Number.isSafeInteger(number)) return undefined;
  return number;
}

function DateOperand({ rule, root }: { rule: FilterRule; root: FilterGroup }) {
  const { table } = useTableViewCtx();
  const updateRule = useFilterRuleUpdate(root, rule.id);
  const property = table.getColumnInfo(rule.propertyId);
  const timeZone = getTimeZone(property.config as DateConfig);
  const [preset, setPreset] = useState<DatePreset | null>(
    getDatePreset(rule.value),
  );

  return (
    <div className="flex min-w-24 flex-1 gap-1">
      <Select
        items={DATE_PRESETS}
        value={preset}
        onValueChange={(nextPreset) => {
          if (nextPreset === null) return;
          setPreset(nextPreset);
          if (nextPreset === "custom") return;
          const timestamp = getPresetTimestamp(nextPreset, timeZone);
          if (timestamp !== undefined) {
            updateRule({ timestamp, preset: nextPreset });
          }
        }}
      >
        <SelectTrigger
          aria-label="Date preset select"
          className="w-32 border border-border"
        >
          <SelectValue placeholder="Select date" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {DATE_PRESETS.map(({ value, label }) => (
              <SelectItem key={value} value={value} label={label} />
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {preset === "custom" && (
        <CustomDateOperand
          value={getRecordNumber(rule.value, "timestamp")}
          timeZone={timeZone}
          onValueChange={(timestamp) =>
            updateRule(timestamp === undefined ? undefined : { timestamp })
          }
        />
      )}
    </div>
  );
}

const DATE_PRESETS = [
  { value: "today", label: "Today" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "yesterday", label: "Yesterday" },
  { value: "one-week-ago", label: "One week ago" },
  { value: "one-week-from-now", label: "One week from now" },
  { value: "one-month-ago", label: "One month ago" },
  { value: "one-month-from-now", label: "One month from now" },
  { value: "custom", label: "Custom date" },
] as const;

type DatePreset = (typeof DATE_PRESETS)[number]["value"];

function getDatePreset(value: FilterValue | undefined): DatePreset | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }
  const preset = value.preset;
  return typeof preset === "string" &&
    DATE_PRESETS.some(({ value }) => value === preset)
    ? (preset as DatePreset)
    : getRecordNumber(value, "timestamp") === undefined
      ? null
      : "custom";
}

function getPresetTimestamp(
  preset: Exclude<DatePreset, "custom">,
  timeZone: string,
) {
  const today = dateKeyToCalendarDate(formatDateValue(Date.now(), timeZone));
  if (!today) return undefined;
  const date =
    preset === "tomorrow"
      ? addDays(today, 1)
      : preset === "yesterday"
        ? addDays(today, -1)
        : preset === "one-week-ago"
          ? addWeeks(today, -1)
          : preset === "one-week-from-now"
            ? addWeeks(today, 1)
            : preset === "one-month-ago"
              ? addMonths(today, -1)
              : preset === "one-month-from-now"
                ? addMonths(today, 1)
                : today;
  return parseDate(calendarDateKey(date), timeZone);
}

function CustomDateOperand({
  value,
  timeZone,
  onValueChange,
}: {
  value: number | undefined;
  timeZone: string;
  onValueChange: (value: number | undefined) => void;
}) {
  const authoritative = formatDateValue(value, timeZone);
  const [open, setOpen] = useState(false);
  const { props } = useInputField({
    id: "filter-custom-date",
    initialValue: authoritative,
    validate: (value) => !value || parseDate(value, timeZone) !== undefined,
    onUpdate: (value) => {
      if (!value) {
        onValueChange(undefined);
        return;
      }
      const timestamp = parseDate(value, timeZone);
      if (timestamp !== undefined) onValueChange(timestamp);
    },
    autoFocus: false,
    restoreInvalidValueOnBlur: true,
    reconcileCommittedValue: true,
  });

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label="Custom date select"
        render={
          <Button
            type="button"
            className="h-7 min-w-32 flex-1 justify-start px-2 font-normal"
          >
            {authoritative || "Select date"}
          </Button>
        }
      />
      <PopoverContent align="start" className="w-fit p-0">
        <div className="p-2">
          <Input
            {...props}
            aria-label="Custom date input"
            placeholder="YYYY-MM-DD"
          />
        </div>
        <Calendar
          mode="single"
          selected={dateKeyToCalendarDate(authoritative)}
          onSelect={(date) => {
            if (!date) return;
            const nextValue = calendarDateKey(date);
            const timestamp = parseDate(nextValue, timeZone);
            if (timestamp === undefined) return;
            onValueChange(timestamp);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

function DateRangeOperand({
  rule,
  root,
}: {
  rule: FilterRule;
  root: FilterGroup;
}) {
  const { table } = useTableViewCtx();
  const updateRule = useFilterRuleUpdate(root, rule.id);
  const property = table.getColumnInfo(rule.propertyId);
  const timeZone = getTimeZone(property.config as DateConfig);
  const authoritativeStart = formatDateValue(
    getRecordNumber(rule.value, "start"),
    timeZone,
  );
  const authoritativeEnd = formatDateValue(
    getRecordNumber(rule.value, "end"),
    timeZone,
  );
  const [start, setStart] = useState(authoritativeStart);
  const [end, setEnd] = useState(authoritativeEnd);
  const [open, setOpen] = useState(false);
  const [selectingEnd, setSelectingEnd] = useState(false);
  const startRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLInputElement>(null);
  const restore = () => {
    setStart(authoritativeStart);
    setEnd(authoritativeEnd);
    setSelectingEnd(false);
  };
  const commit = (nextStart: string, nextEnd: string) => {
    if (nextStart === authoritativeStart && nextEnd === authoritativeEnd) {
      return;
    }
    if (!nextStart && !nextEnd) {
      if (authoritativeStart || authoritativeEnd) updateRule(undefined);
      restore();
      return;
    }
    const startTimestamp = parseDate(nextStart, timeZone);
    const endTimestamp = parseDate(nextEnd, timeZone);
    if (
      startTimestamp === undefined ||
      endTimestamp === undefined ||
      startTimestamp > endTimestamp
    ) {
      restore();
      return;
    }
    updateRule({ start: startTimestamp, end: endTimestamp });
    restore();
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    event.stopPropagation();
    if (event.key === "Enter") commit(start, end);
  };
  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    if (
      event.relatedTarget === startRef.current ||
      event.relatedTarget === endRef.current
    ) {
      return;
    }
    commit(start, end);
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label="Date range select"
        render={
          <Button
            type="button"
            className="h-7 min-w-40 flex-1 justify-start px-2 font-normal"
          >
            {start && end ? `${start} → ${end}` : "Select a range"}
          </Button>
        }
      />
      <PopoverContent align="start" className="w-fit p-2">
        <div className="flex flex-col gap-2">
          <Input
            ref={startRef}
            aria-label="Starting"
            placeholder="Starting"
            value={start}
            onChange={(event) => {
              const next = event.currentTarget.value;
              setStart(next);
              setSelectingEnd(false);
            }}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
          />
          <Input
            ref={endRef}
            aria-label="Ending"
            placeholder="Ending"
            value={end}
            onChange={(event) => {
              const next = event.currentTarget.value;
              setEnd(next);
              setSelectingEnd(false);
            }}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
          />
        </div>
        <Calendar
          mode="range"
          selected={{
            from: dateKeyToCalendarDate(start),
            to: dateKeyToCalendarDate(end),
          }}
          onSelect={(range) => {
            const nextStart = range?.from ? calendarDateKey(range.from) : "";
            const nextEnd = range?.to ? calendarDateKey(range.to) : "";
            if (!nextStart) {
              setStart("");
              setEnd("");
              setSelectingEnd(false);
              updateRule(undefined);
              return;
            }
            if (!selectingEnd) {
              setStart(nextStart);
              setEnd("");
              setSelectingEnd(true);
              return;
            }
            setStart(nextStart);
            setEnd(nextEnd);
            setSelectingEnd(false);
            if (nextEnd) commit(nextStart, nextEnd);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

function useFilterRuleUpdate(root: FilterGroup, ruleId: string) {
  const { table } = useTableViewCtx();

  return (value: FilterValue | undefined) =>
    table.setFilters(
      updateFilterNode(root, ruleId, (node) => {
        if (node.kind !== "rule") return node;
        return value === undefined ? omitRuleValue(node) : { ...node, value };
      }),
    );
}
