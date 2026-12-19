import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { RatingInput } from "./rating-input";

function Rating({
  initial = null,
  onChange,
}: {
  initial?: number | null;
  onChange: (rating: number) => void;
}) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <span id="rating-label">Rating</span>
      <RatingInput
        name="rating"
        labelledBy="rating-label"
        value={value}
        onChange={(rating) => {
          setValue(rating);
          onChange(rating);
        }}
      />
    </>
  );
}

function renderRating(initial?: number | null) {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(<Rating initial={initial} onChange={onChange} />);
  return { user, onChange };
}

describe("RatingInput", () => {
  it("offers ten half-star options in a group named Rating", () => {
    renderRating();

    expect(
      screen.getByRole("radiogroup", { name: "Rating" }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("radio").map((radio) => radio.getAttribute("value")),
    ).toEqual(["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
    expect(screen.getByRole("radio", { name: "4.5 out of 5" })).toHaveAttribute(
      "value",
      "9",
    );
    expect(screen.getByText("Not rated yet")).toBeInTheDocument();
  });

  it("rates by clicking half a star", async () => {
    const { user, onChange } = renderRating();

    await user.click(screen.getByRole("radio", { name: "3.5 out of 5" }));

    expect(onChange).toHaveBeenCalledWith(7);
    expect(screen.getByRole("radio", { name: "3.5 out of 5" })).toBeChecked();
  });

  it("moves half a star with the arrow keys", async () => {
    const { user, onChange } = renderRating(8);

    await user.tab();
    expect(screen.getByRole("radio", { name: "4 out of 5" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenLastCalledWith(9);
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(onChange).toHaveBeenLastCalledWith(7);
    expect(screen.getByRole("radio", { name: "3.5 out of 5" })).toBeChecked();
  });
});
