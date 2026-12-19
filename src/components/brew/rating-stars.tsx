import { formatRating, getStarFills } from "@/lib/rating";
import { cn } from "@/lib/utils";

const sizeClasses = {
  sm: "size-3.75",
  md: "size-4.75",
  lg: "size-6.5",
};

/** One star filling its positioned parent. */
export function Star({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={cn("absolute inset-0 size-full", className)}
    >
      <path d="M12 2.8l2.8 5.7 6.3.9-4.55 4.43 1.07 6.27L12 17.13l-5.62 2.97 1.07-6.27L2.9 9.4l6.3-.9z" />
    </svg>
  );
}

type RatingStarsProps = {
  /** 1–10, shown in half stars. */
  rating: number;
  size?: "sm" | "md" | "lg";
  className?: string;
};

export function RatingStars({
  rating,
  size = "sm",
  className,
}: RatingStarsProps) {
  return (
    <span
      role="img"
      aria-label={formatRating(rating)}
      className={cn("inline-flex gap-px align-middle", className)}
    >
      {getStarFills(rating).map((fill, index) => (
        <span key={index} className={cn("relative", sizeClasses[size])}>
          <Star className="text-line" />
          {fill !== "empty" && (
            <Star
              className={cn(
                "text-cherry",
                fill === "half" && "[clip-path:inset(0_50%_0_0)]",
              )}
            />
          )}
        </span>
      ))}
    </span>
  );
}
