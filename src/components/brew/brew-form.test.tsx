import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createBrew } from "@/server/actions/brews";
import type { BrewDTO } from "@/server/data/brews";

import { BrewForm } from "./brew-form";

const push = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));
vi.mock("@/server/actions/brews", () => ({ createBrew: vi.fn() }));
vi.mock("@/server/actions/beans", () => ({
  createBean: vi.fn(),
  updateBean: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
});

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

describe("BrewForm saving", () => {
  function save(user: ReturnType<typeof userEvent.setup>) {
    return user.click(screen.getByRole("button", { name: "Save brew" }));
  }

  it("says what's missing and doesn't send anything", async () => {
    const { user } = renderForm();

    await save(user);

    expect(field("Dose")).toHaveAccessibleDescription("Enter the dose");
    expect(field("Dose")).toHaveFocus();
    expect(field("Water")).toHaveAccessibleDescription("Enter the water");
    expect(
      screen.getByRole("radiogroup", { name: "Rating" }),
    ).toHaveAccessibleDescription("Choose a rating");
    expect(createBrew).not.toHaveBeenCalled();
  });

  it("clears an error once the field is fixed", async () => {
    const { user } = renderForm();

    await save(user);
    await user.type(field("Dose"), "15");

    expect(field("Dose")).not.toHaveAccessibleDescription();
    // The water was filled in from the dose, so its error goes too.
    expect(field("Water")).not.toHaveAccessibleDescription();
  });

  it("sends the form's values and goes to the dashboard", async () => {
    vi.mocked(createBrew).mockResolvedValue({
      ok: true,
      // Only the result's ok matters here.
      data: { id: "brew-1" } as BrewDTO,
    });
    const { user } = renderForm();

    await user.type(field("Dose"), "15");
    await user.type(field("Grinder"), "Comandante C40");
    await user.click(screen.getByRole("radio", { name: "4.5 out of 5" }));
    await save(user);

    expect(createBrew).toHaveBeenCalledWith(
      expect.objectContaining({
        method: "V60",
        params: {},
        beanId: null,
        brewedAt: expect.stringMatching(/^\d{4}-\d\d-\d\dT.*Z$/),
        doseG: 15,
        waterG: 240,
        yieldG: null,
        waterTempC: 94,
        totalTimeS: 180,
        grinder: "Comandante C40",
        rating: 9,
      }),
    );
    expect(toast.success).toHaveBeenCalledWith("Brew saved");
    expect(push).toHaveBeenCalledWith("/dashboard");
  });

  it("puts the server's errors on their fields", async () => {
    vi.mocked(createBrew).mockResolvedValue({
      ok: false,
      error: "Check the highlighted fields",
      fieldErrors: { beanId: ["Choose a bean from your shelf"] },
    });
    const { user } = renderForm();

    await user.type(field("Dose"), "15");
    await user.click(screen.getByRole("radio", { name: "4 out of 5" }));
    await save(user);

    const bean = screen.getByRole("button", { name: /^Bean/ });
    expect(bean).toHaveAccessibleDescription("Choose a bean from your shelf");
    expect(bean).toHaveFocus();
    expect(push).not.toHaveBeenCalled();
  });

  it("says so when the brew couldn't be sent", async () => {
    vi.mocked(createBrew).mockRejectedValue(new TypeError("Failed to fetch"));
    const { user } = renderForm();

    await user.type(field("Dose"), "15");
    await user.click(screen.getByRole("radio", { name: "4 out of 5" }));
    await save(user);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "The brew wasn't saved. Check your connection and try again.",
    );
  });
});
