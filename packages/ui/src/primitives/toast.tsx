"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner, toast } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-bacPri group-[.toaster]:text-texPri group-[.toaster]:border-borPriTra group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-texTer ",
          actionButton:
            "group-[.toast]:bg-bacAccPri group-[.toast]:text-texInvPri",
          cancelButton: "group-[.toast]:bg-bacTer group-[.toast]:text-texPri ",
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
