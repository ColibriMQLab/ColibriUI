import React from "react";
import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { Slider } from "..";

const renderSlider = (props: Partial<React.ComponentProps<typeof Slider>>) =>
  render(
    <Slider
      data-testid="slider"
      value={40}
      onChange={() => {}}
      ariaLabel="Volume"
      {...(props as object)}
    />,
  );

describe("<Slider />", () => {
  it("is not full width by default", () => {
    renderSlider({});
    expect(screen.getByTestId("slider")).not.toHaveClass("full_width");
  });

  it("stretches to the parent with fullWidth", () => {
    renderSlider({ fullWidth: true });
    expect(screen.getByTestId("slider")).toHaveClass("full_width");
  });

  it("reserves no caption space without labels", () => {
    renderSlider({ ticks: [{ value: 0 }, { value: 100 }] });
    expect(screen.getByTestId("slider")).not.toHaveClass("with_captions");
  });

  it("reserves caption space when ticks have labels", () => {
    renderSlider({
      ticks: [
        { value: 0, label: "£0" },
        { value: 100, label: "£100+" },
      ],
    });
    expect(screen.getByTestId("slider")).toHaveClass("with_captions");
  });

  it("reserves caption space for number ticks, which show their value", () => {
    renderSlider({ ticks: [0, 50, 100] });
    expect(screen.getByTestId("slider")).toHaveClass("with_captions");
  });

  it("reserves caption space with showValue", () => {
    renderSlider({ showValue: true });
    expect(screen.getByTestId("slider")).toHaveClass("with_captions");
  });
});
