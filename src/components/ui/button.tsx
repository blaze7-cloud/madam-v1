import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/src/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-2xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-[#BE123C] text-white shadow-md shadow-rose-200/60 hover:bg-[#A21033] active:bg-[#881337]",
        wine:
          "bg-[#881337] text-white shadow-sm hover:bg-[#700F2D]",
        gold:
          "bg-[#FEE2E2] text-[#881337] hover:bg-[#FCD2D2]",
        outline:
          "border border-gray-200 bg-white text-gray-800 hover:bg-gray-50 hover:border-gray-300",
        secondary:
          "bg-[#FFF1F2] text-[#BE123C] hover:bg-[#FEE2E2]",
        ghost:
          "text-gray-600 hover:bg-[#FFF1F2] hover:text-[#BE123C]",
        link:
          "text-[#BE123C] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-12 px-6 py-3 text-sm font-semibold",
        sm: "h-9 rounded-xl px-3 text-xs",
        lg: "h-14 rounded-2xl px-8 text-base font-semibold",
        icon: "h-10 w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
