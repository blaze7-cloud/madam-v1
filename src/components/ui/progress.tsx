import * as React from "react";
import { cn } from "@/src/lib/utils";

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
  segments?: number;
  activeSegment?: number;
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value = 0, segments, activeSegment, ...props }, ref) => {
    if (segments && segments > 1) {
      return (
        <div ref={ref} className={cn("flex w-full gap-2 items-center", className)} {...props}>
          {Array.from({ length: segments }).map((_, index) => {
            const isActive = activeSegment !== undefined ? index <= activeSegment : false;
            return (
              <div
                key={index}
                className={cn(
                  "h-1 flex-1 rounded-full transition-all duration-300",
                  isActive ? "bg-[#D4A359]" : "bg-[#EFE3DC]"
                )}
              />
            );
          })}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        className={cn(
          "relative h-2 w-full overflow-hidden rounded-full bg-[#EFE3DC]",
          className
        )}
        {...props}
      >
        <div
          className="h-full w-full flex-1 bg-[#882442] transition-all duration-300"
          style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
        />
      </div>
    );
  }
);
Progress.displayName = "Progress";

export { Progress };
