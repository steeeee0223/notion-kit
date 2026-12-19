import { cn, cva, type VariantProps } from "@notion-kit/cn";

const typographyVariants = cva("", {
  variants: {
    type: {
      h1: "text-[40px]/tight font-bold",
      /**
       * @prop h2
       * @note tx-heading-17-semi
       */
      h2: "text-lg/[22px] font-semibold",
      /**
       * @prop h3
       * @note tx-uiregular-14-semi
       */
      h3: "text-sm/5 font-semibold",
      /**
       * @prop body
       * @note tx-body-14-reg
       */
      body: "text-sm/5 font-normal",
      label: "text-xs/4.5 font-medium",
      desc: "text-xs/4",
    },
  },
});
export type Typography = VariantProps<typeof typographyVariants>["type"];
export const typography = (type: Typography) => typographyVariants({ type });

const buttonStyles = cva(
  [
    "inline-flex animate-bg-in cursor-pointer items-center justify-center gap-1.5 rounded-sm text-sm/tight font-normal whitespace-nowrap select-none",
    "fill-current focus-visible:shadow-focus-ring focus-visible:outline-hidden disabled:cursor-not-allowed",
    "[&_svg]:block [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        solid: "font-medium shadow-button disabled:shadow-none",
        soft: "",
        outline:
          "border border-borPriTra enabled:hover:bg-outButHovBac enabled:active:bg-outButPreBac disabled:border-borSec",
        ghost:
          "enabled:hover:bg-butHovBac enabled:active:bg-butPreBac aria-pressed:bg-butPreBac",
      },
      size: {
        xs: "h-6 px-1.5",
        sm: "h-7 px-2",
        md: "h-8 px-3",
        lg: "h-9 px-4",
        "icon-2xs": "size-5",
        "icon-xs": "size-6",
        "icon-sm": "size-7",
        "icon-md": "size-8",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: { size: "sm" },
  },
);

const neutralColors = {
  primary: "text-texPri fill-icoPri",
  secondary: "text-texSec fill-icoSec",
  tertiary: "text-texTer fill-icoTer",
};

const actionColors = {
  blue: {
    solid:
      "bg-bluBacAccPri text-bluTexInvPri fill-bluIcoInvPri enabled:hover:bg-bluBacAccSec enabled:active:bg-bluBacAccPri disabled:bg-bluBacSec",
    soft: "bg-bluBacSecTra text-bluTexAccPri fill-bluIcoAccPri enabled:hover:bg-bluBacTerTra enabled:active:bg-bluBacTer disabled:bg-bluBacPriTra",
    states:
      "focus-visible:shadow-button-focus disabled:fill-bluIcoTer disabled:text-bluTexTer",
  },
  red: {
    solid:
      "bg-redBacAccPri text-redTexInvPri fill-redIcoInvPri enabled:hover:bg-redBacAccSec enabled:active:bg-redBacAccPri disabled:bg-redBacSec",
    soft: "bg-redBacSecTra text-redTexAccPri fill-redIcoAccPri enabled:hover:bg-redBacTerTra enabled:active:bg-redBacTer disabled:bg-redBacPriTra",
    states: "disabled:fill-redIcoTer disabled:text-redTexTer",
  },
};

export type ButtonVariants = VariantProps<typeof buttonStyles> & {
  color?: keyof typeof neutralColors | keyof typeof actionColors;
};

export function buttonVariants({
  variant = "outline",
  size,
  color,
  className,
}: ButtonVariants & { className?: string } = {}) {
  const base = buttonStyles({ variant, size });
  if (!variant) return cn(base, className);
  if (variant === "solid" || variant === "soft") {
    const action = color === "red" ? actionColors.red : actionColors.blue;
    return cn(base, action[variant], action.states, className);
  }

  const disabled = "disabled:fill-icoDis disabled:text-texDis";
  if (variant === "outline") {
    return cn(
      base,
      color === "secondary" ? neutralColors.secondary : neutralColors.primary,
      disabled,
      className,
    );
  }

  const tone =
    color === "primary" || color === "tertiary" ? color : "secondary";
  return cn(
    base,
    neutralColors[tone],
    disabled,
    tone === "secondary" &&
      "enabled:hover:fill-icoPri enabled:hover:text-texPri enabled:active:fill-icoPri enabled:active:text-texPri",
    tone === "tertiary" &&
      "enabled:hover:fill-icoSec enabled:hover:text-texSec enabled:active:fill-icoSec enabled:active:text-texSec",
    className,
  );
}

export const menuItemVariants = cva(
  [
    "mx-1 flex min-h-7 w-[calc(100%-8px)] animate-bg-in cursor-pointer items-center rounded-md px-2 text-sm/tight select-none hover:bg-bacTerTra focus-visible:outline-hidden",
    "fill-icoPri [&_svg]:block [&_svg]:shrink-0",
    "data-highlighted:bg-bacTerTra",
    "data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:fill-icoDis data-disabled:text-texDis",
  ],
  {
    variants: {
      variant: {
        default: "text-texPri",
        secondary: "fill-icoSec text-texSec",
        sidebar:
          "fill-icoSec text-texAccPri aria-selected:bg-bacTerTra aria-selected:text-texPri",
        warning: "hover:fill-redIcoAccPri hover:text-redTexAccPri",
        error: "fill-redIcoAccPri text-redTexAccPri",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);
export type MenuItemVariants = VariantProps<typeof menuItemVariants>;

const inputBorder =
  "ring-1 ring-borPriTra ring-inset has-[input[aria-invalid='true']]:bg-redBacAccPri/15 has-[input[aria-invalid='true']]:ring-2 has-[input[aria-invalid='true']]:ring-redBorAccPri";

export const inputVariants = cva(
  [
    "relative flex w-full cursor-text items-center rounded-md bg-bacSecTra text-texPri transition-colors",
    "[&_input]:block [&_input]:w-full [&_input]:bg-transparent [&_input]:p-0 [&_input]:text-inherit",
  ],
  {
    variants: {
      variant: {
        default: [inputBorder, "focus-within:shadow-notion"],
        plain: inputBorder,
        /**
         * transparent and without border
         */
        flat: "bg-transparent",
      },
      size: {
        default: "h-7 px-1.5 text-sm",
        lg: "h-[34px] px-2.5 text-[15px]/[26px]",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
export type InputVariants = VariantProps<typeof inputVariants>;

export const groupVariants = cva("flex flex-col gap-px py-1");
