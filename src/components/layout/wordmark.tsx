import { cn } from "@/lib/utils";

type WordmarkProps = {
  className?: string;
  /** Lets a compact layout hide the name and keep the dot. */
  labelClassName?: string;
};

export function Wordmark({ className, labelClassName }: WordmarkProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-[1.1875rem] font-[760] tracking-[-0.01em] font-stretch-115%",
        className,
      )}
    >
      <span aria-hidden="true" className="size-3 rounded-full bg-cherry" />
      <span className={labelClassName}>BrewDB</span>
    </span>
  );
}
