import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

// Palette multicolore validée : vert pour valider, bleu pour consulter,
// rouge pour les actions dangereuses. Chaque variante définit ses deux thèmes.
const palette = {
  primary:
    "border-transparent bg-[#047857] text-white hover:bg-[#065F46] dark:bg-[#34D399] dark:text-[#052E1F] dark:hover:bg-[#10B981]",
  secondary:
    "border-gray-300 bg-white text-gray-900 hover:bg-gray-50 dark:border-gray-700 dark:bg-[#111816] dark:text-gray-100 dark:hover:bg-[#17201D]",
  danger:
    "border-transparent bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:text-white dark:hover:bg-red-600",
  dangerGhost:
    "border-transparent bg-transparent text-red-600 hover:bg-red-50 dark:bg-transparent dark:text-red-400 dark:hover:bg-red-950/40",
  info:
    "border-transparent bg-transparent text-[#1D4ED8] hover:bg-[#DBEAFE] dark:text-[#93B4F7] dark:hover:bg-[#1E2A50]",
  ghost:
    "border-transparent bg-transparent text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white",
  link:
    "border-transparent bg-transparent text-[#047857] underline-offset-4 hover:underline dark:text-[#34D399]",
} as const;

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border bg-clip-padding text-sm font-medium select-none transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        ...palette,
        // Alias temporaires pour migrer sans casser les appels existants.
        default: palette.primary,
        outline: palette.secondary,
        destructive: palette.dangerGhost,
      },
      size: {
        md: "min-h-10 px-4 py-2",
        lg: "min-h-11 px-5 py-2.5",
        sm: "min-h-8 px-3 py-1.5 text-xs",
        icon: "size-8 p-0",
        // Tailles historiques conservées pour les consommateurs non migrés.
        default: "min-h-10 px-4 py-2",
        xs: "h-6 gap-1 px-2 text-xs",
        "icon-xs": "size-6 p-0",
        "icon-sm": "size-7 p-0",
        "icon-lg": "size-9 p-0",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type StyleProps = VariantProps<typeof buttonVariants>;
type ButtonProps = React.ComponentProps<"button"> & StyleProps & {
  asChild?: boolean;
  loading?: boolean;
};

function Button({
  className,
  variant = "primary",
  size = "md",
  asChild = false,
  loading = false,
  disabled,
  type,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      {...props}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      // Ne pas transmettre type="button" à un lien rendu par Radix Slot.
      // Les vraies soumissions doivent déclarer type="submit" explicitement.
      type={asChild ? type : (type ?? "button")}
      disabled={disabled || loading || undefined}
      aria-busy={loading || props["aria-busy"]}
      className={cn(buttonVariants({ variant, size }), className)}
    />
  );
}

export { Button, buttonVariants };
