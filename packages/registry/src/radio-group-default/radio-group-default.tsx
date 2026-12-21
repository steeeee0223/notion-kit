import { cn } from "@notion-kit/cn";
import { RadioGroup, RadioGroupItem } from "@notion-kit/ui/primitives";

const PLANS = [
  { value: "free", label: "Free", price: "$0 per member / month" },
  { value: "plus", label: "Plus", price: "$12 per member / month" },
  { value: "business", label: "Business", price: "$24 per member / month" },
  {
    value: "enterprise",
    label: "Enterprise",
    price: "Contact Sales for pricing",
  },
];

export default function RadioGroupDefault({
  disabled = false,
}: {
  disabled?: boolean;
}) {
  return (
    <RadioGroup
      aria-label="Plan"
      defaultValue="plus"
      disabled={disabled}
      className="w-100 gap-2"
    >
      {PLANS.map((plan) => (
        <label
          key={plan.value}
          htmlFor={`plan-${plan.value}`}
          className={cn(
            "flex h-[54px] cursor-pointer items-center gap-3 rounded-lg border border-borPriTra px-3 pr-4 transition-colors",
            "has-data-checked:border-bluBorAccPri has-data-checked:bg-bluBacAccPri/5",
            "hover:bg-bacAccPri/5",
            "has-disabled:cursor-default has-disabled:opacity-50 has-disabled:hover:bg-transparent",
          )}
        >
          <div className="flex flex-1 flex-col gap-0.5">
            <span className="text-[13px]/[18px] font-medium">{plan.label}</span>
            <span className="text-xs/4 text-texSec">{plan.price}</span>
          </div>
          <RadioGroupItem id={`plan-${plan.value}`} value={plan.value} />
        </label>
      ))}
    </RadioGroup>
  );
}
