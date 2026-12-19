import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { RecipeReadout } from "./recipe-readout";

type Props = Parameters<typeof RecipeReadout>[0];

function render(props: Props) {
  const html = renderToStaticMarkup(<RecipeReadout {...props} />);
  const [, spoken = ""] = /class="sr-only">([^<]*)</.exec(html) ?? [];
  const visible = html
    .replace(/<span class="sr-only">[^<]*<\/span>/, "")
    .replace(/<[^>]+>/g, "");
  return { visible, spoken };
}

describe("RecipeReadout", () => {
  it("derives the ratio from dose and water", () => {
    const { visible, spoken } = render({
      basis: "water",
      doseG: 15,
      outputG: 250,
    });
    expect(visible).toBe("15.0g×16.7=250g");
    expect(spoken).toBe("Dose 15.0 g, ratio 1:16.7, water 250 g");
  });

  it("shows espresso yield to one decimal place", () => {
    const { visible, spoken } = render({
      basis: "yield",
      doseG: 18,
      outputG: 38,
    });
    expect(visible).toBe("18.0g×2.1=38.0g out");
    expect(spoken).toBe("Dose 18.0 g, ratio 1:2.1, yield 38.0 g");
  });

  it("rounds the ratio half up", () => {
    const { visible, spoken } = render({
      basis: "water",
      doseG: 17.6,
      outputG: 242,
    });
    expect(visible).toBe("17.6g×13.8=242g");
    expect(spoken).toBe("Dose 17.6 g, ratio 1:13.8, water 242 g");
  });

  it("shows temperature and time when either is passed", () => {
    const { visible, spoken } = render({
      basis: "water",
      doseG: 15,
      outputG: 250,
      tempC: 93.5,
      timeS: 175,
    });
    expect(visible).toBe("15.0g×16.7=250g93.5°C2:55");
    expect(spoken).toContain("temperature 93.5 °C, time 2:55");
  });

  it("renders missing values as en dashes, never NaN", () => {
    const { visible, spoken } = render({
      basis: "water",
      doseG: null,
      outputG: 250,
      tempC: null,
      timeS: null,
    });
    expect(visible).toBe("–×–=250g––");
    expect(visible).not.toContain("NaN");
    expect(spoken).toBe(
      "Dose not set, ratio not set, water 250 g, temperature not set, time not set",
    );
  });

  it("shows a ratio it's given, even before there's a dose", () => {
    const { visible, spoken } = render({
      basis: "water",
      doseG: null,
      outputG: null,
      ratio: 16,
    });
    expect(visible).toBe("–×16.0=–");
    expect(spoken).toBe("Dose not set, ratio 1:16.0, water not set");
  });

  it("renders a number that couldn't be read as an en dash", () => {
    const { visible } = render({
      basis: "water",
      doseG: Number.NaN,
      outputG: 250,
      ratio: Number.NaN,
      tempC: Number.NaN,
      timeS: Number.NaN,
    });
    expect(visible).toBe("–×–=250g––");
  });

  it("treats a zero dose as missing rather than dividing by it", () => {
    const { visible } = render({ basis: "water", doseG: 0, outputG: 250 });
    expect(visible).toBe("0.0g×–=250g");
  });

  it("can count the water up with CSS, keeping the spoken version complete", () => {
    const html = renderToStaticMarkup(
      <RecipeReadout basis="water" doseG={15} outputG={250} countUp />,
    );
    const { visible, spoken } = render({
      basis: "water",
      doseG: 15,
      outputG: 250,
      countUp: true,
    });

    expect(html).toContain('class="count-up" style="--count-to:250"');
    expect(visible).toBe("15.0g×16.7=g");
    expect(spoken).toBe("Dose 15.0 g, ratio 1:16.7, water 250 g");
  });
});
