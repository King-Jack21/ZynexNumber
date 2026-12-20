import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-neo border-neo border-ink font-heading font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-50 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-zy-yellow text-ink shadow-neo hover:shadow-neo-sm hover:-translate-y-1",
        red: "bg-zy-red text-paper shadow-neo-red hover:shadow-neo-sm hover:-translate-y-1",
        blue: "bg-zy-blue text-paper shadow-neo-blue hover:shadow-neo-sm hover:-translate-y-1",
        green: "bg-zy-green text-ink shadow-neo-sm hover:-translate-y-1",
        outline: "bg-paper text-ink shadow-neo-sm hover:-translate-y-1 hover:bg-zy-yellow/20",
        ghost: "bg-transparent shadow-none hover:bg-zy-yellow/20 hover:shadow-neo-sm",
      },
      size: {
        default: "h-11 px-5 text-sm",
        sm: "h-9 px-3 text-xs",
        lg: "h-12 px-7 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
