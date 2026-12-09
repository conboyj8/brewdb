import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { BeanWithStatsDTO } from "@/server/data/beans";

import { BeanLabelCard } from "./bean-label-card";

const bean: BeanWithStatsDTO = {
  id: "bean-1",
  name: "Kiamugumo AA",
  roaster: "Ridgeline Roasters",
  origin: null,
  process: null,
  roastLevel: "LIGHT",
  roastDate: "2026-11-30",
  varietal: null,
  tastingNotes: null,
  archivedAt: null,
  createdAt: "2026-11-01T09:00:00.000Z",
  updatedAt: "2026-11-01T09:00:00.000Z",
  brewCount: 14,
  averageRating: 7.75,
};

function renderCard(
  stats: Pick<BeanWithStatsDTO, "brewCount" | "averageRating">,
) {
  render(<BeanLabelCard bean={{ ...bean, ...stats }} today="2026-12-09" />);
}

describe("BeanLabelCard brew stats", () => {
  it("shows the brew count and average in stars", () => {
    renderCard({ brewCount: 14, averageRating: 7.75 });

    expect(screen.getByText("14 brews,")).toBeInTheDocument();
    expect(screen.getByText("3.9 avg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("average 3.9 out of 5")).toHaveClass("sr-only");
  });

  it("uses the singular for one brew", () => {
    renderCard({ brewCount: 1, averageRating: 8 });

    expect(screen.getByText("1 brew,")).toBeInTheDocument();
    expect(screen.getByText("4.0 avg")).toBeInTheDocument();
  });

  it("says when the bean hasn't been brewed", () => {
    renderCard({ brewCount: 0, averageRating: null });

    expect(screen.getByText("No brews yet")).toBeInTheDocument();
    expect(screen.queryByText(/avg/)).not.toBeInTheDocument();
  });
});
