import * as React from "react";
import { cn } from "@/src/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-12 w-full rounded-2xl border border-[#E7D6CD] bg-white px-4 py-2 text-sm text-[#230B14] ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[#9F8C93] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#882442] focus-visible:border-transparent disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
