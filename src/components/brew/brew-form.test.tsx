import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { BrewForm } from "./brew-form";

vi.mock("@/server/actions/beans", () => ({
  createBean: vi.fn(),
  updateBean: vi.fn(),
}));

function renderForm({ grinders = [] }: { grinders?: string[] } = {}) {
  const user = userEvent.setup();
  render(<BrewForm beans={[]} grinders={grinders} today="2026-12-19" />);
  return { user };
}

// Labels can end in a screen-reader-only unit, e.g. "Dose (g)".
function named(label: string) {
  return new RegExp(`^${label} ?(\\(.+\\))?$`);
}

function field(label: string) {
  return screen.getByRole("textbox", { name: named(label) });
}

describe("BrewForm recipe", () => {
  it("starts from the V60 defaults", () => {
    renderForm();

    expect(screen.getByRole("radio", { name: "V60" })).toBeChecked();
    expect(field("Dose")).toHaveValue("");
    expect(field("Ratio")).toHaveValue("16");
    expect(field("Water")).toHaveValue("");
    expect(field("Water temperature")).toHaveValue("94");
    expect(field("Total time")).toHaveValue("3:00");
  });

  it("works out the water from the dose, and the ratio from the water", async () => {
    const { user } = renderForm();

    await user.type(field("Dose"), "15");
    expect(field("Water")).toHaveValue("240");

    await user.clear(field("Water"));
    await user.type(field("Water"), "250");
    expect(field("Ratio")).toHaveValue("16.7");
    expect(field("Dose")).toHaveValue("15");

    await user.clear(field("Ratio"));
    await user.type(field("Ratio"), "15");
    expect(field("Water")).toHaveValue("225");
  });

  it("keeps a half-typed number as typed", async () => {
    const { user } = renderForm();

    await user.type(field("Dose"), "15.");
    expect(field("Dose")).toHaveValue("15.");
    await user.type(field("Dose"), "5");
    expect(field("Water")).toHaveValue("248");
  });

  it("swaps water for yield with espresso's defaults", async () => {
    const { user } = renderForm();

    await user.type(field("Dose"), "18");
    await user.click(screen.getByRole("radio", { name: "Espresso" }));

    expect(
      screen.queryByRole("textbox", { name: named("Water") }),
    ).not.toBeInTheDocument();
    expect(field("Yield")).toHaveValue("36");
    expect(field("Ratio")).toHaveValue("2");
    expect(field("Water temperature")).toHaveValue("93");
    expect(field("Total time")).toHaveValue("0:28");
    expect(
      screen.getByText(/Change the dose and the yield follows/),
    ).toBeInTheDocument();
  });

  it("leaves the fields the user changed when the method changes", async () => {
    const { user } = renderForm();

    await user.type(field("Dose"), "15");
    await user.clear(field("Water"));
    await user.type(field("Water"), "255");
    await user.clear(field("Water temperature"));
    await user.type(field("Water temperature"), "92");
    await user.click(screen.getByRole("radio", { name: "AeroPress" }));

    expect(field("Ratio")).toHaveValue("17");
    expect(field("Water")).toHaveValue("255");
    expect(field("Water temperature")).toHaveValue("92");
    // Untouched, so it takes the AeroPress default.
    expect(field("Total time")).toHaveValue("2:00");
  });

  it("clears defaults the new method doesn't have", async () => {
    const { user } = renderForm();

    await user.click(screen.getByRole("radio", { name: "Moka pot" }));

    expect(field("Ratio")).toHaveValue("10");
    expect(field("Water temperature")).toHaveValue("");
    expect(field("Total time")).toHaveValue("");
  });
});

describe("BrewForm grinder", () => {
  it("suggests the grinders from earlier brews", () => {
    renderForm({ grinders: ["Comandante C40", "Niche Zero"] });

    // With suggestions, the input is a combobox rather than a plain textbox.
    const grinder = screen.getByRole<HTMLInputElement>("combobox", {
      name: "Grinder",
    });
    const list = grinder.list;
    expect(Array.from(list?.options ?? [], (option) => option.value)).toEqual([
      "Comandante C40",
      "Niche Zero",
    ]);
  });

  it("has no suggestions before the first brew", () => {
    renderForm();

    expect(field("Grinder")).not.toHaveAttribute("list");
  });
});
