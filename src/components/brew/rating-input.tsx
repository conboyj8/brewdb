"use client";

import { type Ref, useState } from "react";

import { formatRating, getStarFills } from "@/lib/rating";
import { cn } from "@/lib/utils";

import { Star } from "./rating-stars";

type RatingInputProps = {
  name: string;
  labelledBy: string;
  describedBy?: string;
  invalid?: boolean;
  /** 1–10, in half stars. */
  value: number | null;
  onChange: (rating: number) => void;
  onBlur?: () => void;
  /** The first option, so a form can move focus here when it's missing. */
  ref?: Ref<HTMLInputElement>;
};

/**
 * Five stars as ten radio buttons, one for each half star. Being native
 * radios, the arrow keys move half a star at a time.
 */
export function RatingInput({
  name,
  labelledBy,
  describedBy,
  invalid,
  value,
  onChange,
  onBlur,
  ref,
}: RatingInputProps) {
  // The rating under the pointer, shown until it leaves the stars.
  const [preview, setPreview] = useState<number | null>(null);
  const fills = getStarFills(preview ?? value ?? 0);

  return (
    <div className="flex items-center gap-3">
      <div
        role="radiogroup"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        onMouseLeave={() => setPreview(null)}
        className="flex gap-0.5 rounded-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
      >
        {fills.map((fill, star) => (
          <span key={star} className="relative size-8 sm:size-6.5">
            <Star className="text-line" />
            {fill !== "empty" && (
              <Star
                className={cn(
                  "text-cherry",
                  fill === "half" && "[clip-path:inset(0_50%_0_0)]",
                )}
              />
            )}
            {[star * 2 + 1, star * 2 + 2].map((rating) => (
              <label
                key={rating}
                onMouseEnter={() => setPreview(rating)}
                className={cn(
                  "absolute inset-y-0 w-1/2 cursor-pointer",
                  rating % 2 === 1 ? "left-0" : "right-0",
                )}
              >
                <input
                  ref={rating === 1 ? ref : undefined}
                  type="radio"
                  name={name}
                  value={rating}
                  checked={value === rating}
                  onChange={() => onChange(rating)}
                  onBlur={onBlur}
                  className="sr-only"
                />
                <span className="sr-only">{formatRating(rating)}</span>
              </label>
            ))}
          </span>
        ))}
      </div>
      {/* The checked radio already says this to screen readers. */}
      <span aria-hidden="true" className="text-sm text-muted-foreground">
        {value ? formatRating(value) : "Not rated yet"}
      </span>
    </div>
  );
}
