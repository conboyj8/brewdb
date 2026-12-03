import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createBean, updateBean } from "@/server/actions/beans";
import type { BeanDTO } from "@/server/data/beans";

import { BeanForm } from "./bean-form";

vi.mock("@/server/actions/beans", () => ({
  createBean: vi.fn(),
  updateBean: vi.fn(),
}));

const saved: BeanDTO = {
  id: "bean-1",
  name: "Kiamugumo AA",
  roaster: "Ridgeline Roasters",
  origin: "Kenya, Kirinyaga",
  process: "WASHED",
  roastLevel: "MEDIUM_LIGHT",
  roastDate: "2026-10-28",
  varietal: null,
  tastingNotes: null,
  archivedAt: null,
  createdAt: "2026-11-01T09:00:00.000Z",
  updatedAt: "2026-11-01T09:00:00.000Z",
};

const onSaved = vi.fn();
const onCancel = vi.fn();

function renderForm(bean?: BeanDTO) {
  const user = userEvent.setup();
  render(<BeanForm bean={bean} onSaved={onSaved} onCancel={onCancel} />);
  return { user };
}

function field(name: string | RegExp) {
  return screen.getByRole("textbox", { name });
}

function roastLevel(name: string) {
  return screen.getByRole("radio", { name });
}

beforeEach(() => {
  vi.resetAllMocks();
});

describe("BeanForm", () => {
  it("says what to fix and doesn't call the server when name and roaster are empty", async () => {
    const { user } = renderForm();

    await user.click(screen.getByRole("button", { name: "Add bean" }));

    expect(field("Name")).toHaveAccessibleDescription("Enter the bean's name");
    expect(field("Name")).toBeInvalid();
    expect(field("Roaster")).toHaveAccessibleDescription("Enter the roaster");
    expect(field("Name")).toHaveFocus();
    expect(createBean).not.toHaveBeenCalled();
  });

  it("sends cleaned-up values and hands back the saved bean", async () => {
    vi.mocked(createBean).mockResolvedValue({ ok: true, data: saved });
    const { user } = renderForm();

    await user.type(field("Name"), "  Kiamugumo AA ");
    await user.type(field("Roaster"), "Ridgeline Roasters");
    await user.click(roastLevel("Medium"));
    await user.type(screen.getByLabelText(/Roast date/), "2026-10-28");
    await user.click(screen.getByRole("button", { name: "Add bean" }));

    expect(createBean).toHaveBeenCalledWith({
      name: "Kiamugumo AA",
      roaster: "Ridgeline Roasters",
      origin: null,
      process: null,
      roastLevel: "MEDIUM",
      roastDate: "2026-10-28",
      varietal: null,
      tastingNotes: null,
    });
    expect(onSaved).toHaveBeenCalledWith(saved);
  });

  it("puts the server's field errors on their fields", async () => {
    vi.mocked(createBean).mockResolvedValue({
      ok: false,
      error: "Check the highlighted fields",
      fieldErrors: { roaster: ["Use 80 characters or fewer"] },
    });
    const { user } = renderForm();

    await user.type(field("Name"), "Kiamugumo AA");
    await user.type(field("Roaster"), "Ridgeline Roasters");
    await user.click(screen.getByRole("button", { name: "Add bean" }));

    expect(field("Roaster")).toHaveAccessibleDescription(
      "Use 80 characters or fewer",
    );
    expect(field("Roaster")).toHaveFocus();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it("shows the server's message when no single field is to blame", async () => {
    vi.mocked(updateBean).mockResolvedValue({
      ok: false,
      error: "Bean not found",
    });
    const { user } = renderForm(saved);

    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Bean not found");
  });

  it("says so when the server can't be reached", async () => {
    vi.mocked(createBean).mockRejectedValue(new TypeError("Failed to fetch"));
    const { user } = renderForm();

    await user.type(field("Name"), "Kiamugumo AA");
    await user.type(field("Roaster"), "Ridgeline Roasters");
    await user.click(screen.getByRole("button", { name: "Add bean" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "The bean wasn't saved. Check your connection and try again.",
    );
  });

  it("starts from the bean being edited and saves through updateBean", async () => {
    vi.mocked(updateBean).mockResolvedValue({ ok: true, data: saved });
    const { user } = renderForm(saved);

    expect(field("Name")).toHaveValue("Kiamugumo AA");
    expect(field(/^Origin/)).toHaveValue("Kenya, Kirinyaga");
    expect(roastLevel("Medium-light")).toBeChecked();

    await user.clear(field(/^Origin/));
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(updateBean).toHaveBeenCalledWith(
      "bean-1",
      expect.objectContaining({ origin: null, process: "WASHED" }),
    );
  });

  it("picks a roast level with the arrow keys and can clear it", async () => {
    const { user } = renderForm();
    expect(
      screen.getByRole("radiogroup", { name: /Roast level/ }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Clear roast level" }),
    ).not.toBeInTheDocument();

    await user.click(roastLevel("Light"));
    await user.keyboard("{ArrowRight}");
    expect(roastLevel("Medium-light")).toBeChecked();

    await user.click(screen.getByRole("button", { name: "Clear roast level" }));
    expect(screen.queryByRole("radio", { checked: true })).toBeNull();
  });

  it("calls onCancel without saving", async () => {
    const { user } = renderForm();

    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onCancel).toHaveBeenCalledOnce();
    expect(createBean).not.toHaveBeenCalled();
  });
});
