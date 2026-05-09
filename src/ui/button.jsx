import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "../lib/utils/cn";


const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // Primary — sky filled (main CTA, matches "Log In" / "Book Now")
        default: "bg-sky-900 text-white shadow-sm hover:bg-sky-600 active:scale-95",
        // Outline — sky border, transparent bg
        outline: "border-2 border-sky-500 text-sky-500 bg-transparent hover:bg-sky-50 active:scale-95",
        // Ghost — no border, subtle hover
        ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-800 active:scale-95",
        // Destructive — red for delete/danger actions
        destructive: "bg-red-500 text-white shadow-sm hover:bg-red-600 active:scale-95",
        // Secondary — slate, subdued
        secondary: "bg-slate-100 text-slate-700 hover:bg-slate-200 active:scale-95",
        // Link — plain underline
        link: "text-sky-500 underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";

export { Button, buttonVariants };