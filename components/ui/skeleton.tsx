import { cn } from "@/lib/utils";

/** Skeleton dengan shimmer halftone, dipakai di seluruh loading state. */
function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-neo border-2 border-ink/15 bg-zy-yellow/20",
        "before:absolute before:inset-0 before:animate-shimmer before:bg-[linear-gradient(110deg,transparent_30%,rgba(0,0,0,0.08)_50%,transparent_70%)] before:bg-[length:200%_100%]",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
