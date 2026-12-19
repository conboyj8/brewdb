import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import type { BrewMethod } from "@/lib/brew-methods";

import { MethodPicker } from "./method-picker";

function Picker({ onChange }: { onChange: (method: BrewMethod) => void }) {
  const [method, setMethod] = useState<BrewMethod>("V60");
  return (
    <>
      <h2 id="method-title">Method</h2>
      <MethodPicker
        name="method"
        labelledBy="method-title"
        value={method}
        onChange={(next) => {
          setMethod(next);
          onChange(next);
        }}
      />
    </>
  );
}

function renderPicker() {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(<Picker onChange={onChange} />);
  return { user, onChange };
}

describe("MethodPicker", () => {
  it("offers every method in one group named by the title", () => {
    renderPicker();

    const group = screen.getByRole("radiogroup", { name: "Method" });
    expect(group).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(10);
    expect(screen.getByRole("radio", { name: "V60" })).toBeChecked();
  });

  it("chooses a method when its tile is clicked", async () => {
    const { user, onChange } = renderPicker();

    await user.click(screen.getByText("Espresso"));

    expect(onChange).toHaveBeenCalledWith("ESPRESSO");
    expect(screen.getByRole("radio", { name: "Espresso" })).toBeChecked();
  });

  it("moves between methods with the arrow keys", async () => {
    const { user, onChange } = renderPicker();

    await user.tab();
    expect(screen.getByRole("radio", { name: "V60" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Kalita Wave" })).toBeChecked();
    expect(onChange).toHaveBeenLastCalledWith("KALITA_WAVE");

    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(screen.getByRole("radio", { name: "Other" })).toBeChecked();
  });
});
