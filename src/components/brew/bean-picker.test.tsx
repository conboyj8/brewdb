import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { type BeanOption, BeanPicker } from "./bean-picker";

const beans: BeanOption[] = [
  {
    id: "bean-1",
    name: "Kiamugumo AA",
    roaster: "Ridgeline Roasters",
    roastDate: "2026-12-10",
  },
  {
    id: "bean-2",
    name: "La Esperanza",
    roaster: "Northside",
    roastDate: null,
  },
];

function Picker({
  initial = null,
  onChange,
}: {
  initial?: string | null;
  onChange: (beanId: string | null) => void;
}) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <span id="bean-label">Bean</span>
      <BeanPicker
        id="bean"
        labelId="bean-label"
        aria-invalid={false}
        aria-describedby={undefined}
        beans={beans}
        today="2026-12-19"
        value={value}
        onChange={(beanId) => {
          setValue(beanId);
          onChange(beanId);
        }}
      />
    </>
  );
}

function renderPicker(initial?: string | null) {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(<Picker initial={initial} onChange={onChange} />);
  return { user, onChange };
}

function picker() {
  return screen.getByRole("button", { name: /^Bean/ });
}

// jsdom drops the space that follows the sr-only comma; browsers keep it.
function beanName(name: string, details: string) {
  return new RegExp(`^Bean ${name}, ?${details}$`);
}

describe("BeanPicker", () => {
  it("is named by its label and the chosen bean", () => {
    renderPicker("bean-1");

    expect(picker()).toHaveAccessibleName(
      beanName("Kiamugumo AA", "Ridgeline Roasters, 9 days off roast"),
    );
  });

  it("asks for a bean when none is chosen", () => {
    renderPicker();

    expect(picker()).toHaveAccessibleName("Bean Choose a bean");
  });

  it("searches by name or roaster and chooses with the keyboard", async () => {
    const { user, onChange } = renderPicker();

    await user.click(picker());
    await user.keyboard("north");

    expect(screen.getAllByRole("option")).toHaveLength(1);
    await user.keyboard("{Enter}");

    expect(onChange).toHaveBeenCalledWith("bean-2");
    expect(picker()).toHaveAccessibleName(
      beanName("La Esperanza", "Northside"),
    );
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("says when nothing matches", async () => {
    const { user } = renderPicker();

    await user.click(picker());
    await user.keyboard("bean-1");

    expect(screen.queryByRole("option")).not.toBeInTheDocument();
    expect(screen.getByText("No beans match.")).toBeInTheDocument();
  });

  it("can go back to no bean", async () => {
    const { user, onChange } = renderPicker("bean-1");

    await user.click(picker());
    await user.click(screen.getByRole("option", { name: "No bean" }));

    expect(onChange).toHaveBeenCalledWith(null);
    expect(picker()).toHaveAccessibleName("Bean Choose a bean");
  });
});
