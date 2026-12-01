import { cn } from "@/lib/utils";

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-[1.1875rem] font-[760] tracking-[-0.01em] font-stretch-115%",
        className,
      )}
    >
      <span aria-hidden="true" className="size-3 rounded-full bg-cherry" />
      BrewDB
    </span>
  );
}
