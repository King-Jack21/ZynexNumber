import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-neo border-neo px-2.5 py-1 text-xs font-heading font-bold transition-colors",
  {
    variants: {
      variant: {
        default: "border-ink bg-zy-yellow text-ink",
        blue: "border-ink bg-zy-blue text-paper",
        red: "border-ink bg-zy-red text-paper",
        green: "border-ink bg-zy-green text-ink",
        neutral: "border-ink bg-paper text-ink",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
